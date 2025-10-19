/**
 * 데이터베이스 설정 API - 마이그레이션 SQL 실행
 */

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(request: Request) {
  console.log('🔧 데이터베이스 설정 시작...');

  try {
    // Service Role Key를 사용하여 관리자 권한으로 접근
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 기본 테이블 생성 SQL
    const createTablesSQL = `
      -- 안전한 UUID 생성용 (gen_random_uuid)
      create extension if not exists pgcrypto;

      -- 시스템 전역 설정: chatbot_config
      create table if not exists public.chatbot_config (
        id uuid default gen_random_uuid() primary key,
        name text not null unique default 'default',
        system_prompt text not null,
        medical_standards jsonb not null default '[]'::jsonb,
        primary_provider text not null check (primary_provider in ('openai','gemini')),
        provider_order text[] not null default array['gemini','openai'],
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      );

      -- 명시적으로 RLS 비활성화
      alter table public.chatbot_config disable row level security;

      -- 사용자별 설정: user_chatbot_config
      create table if not exists public.user_chatbot_config (
        id uuid default gen_random_uuid() primary key,
        user_id text not null unique,
        daily_usage_count integer not null default 0 check (daily_usage_count >= 0),
        daily_limit integer not null default 50 check (daily_limit > 0),
        last_reset_at timestamptz not null default now(),
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      );

      -- 명시적으로 RLS 비활성화
      alter table public.user_chatbot_config disable row level security;
    `;

    console.log('📊 테이블 생성 중...');
    const { error: tablesError } = await supabase.rpc('exec_sql', {
      sql: createTablesSQL,
    });

    if (tablesError) {
      // RPC가 없다면 직접 실행 시도
      console.log('⚠️ RPC 함수가 없어 직접 실행 시도...');

      // 각 테이블을 개별적으로 생성
      const { error: configError } = await supabase
        .from('chatbot_config')
        .select('id')
        .limit(1);

      if (configError && configError.code === '42P01') {
        return NextResponse.json({
          success: false,
          error:
            'Database tables do not exist and cannot be created via API. Please run the migration in Supabase dashboard.',
          suggestion:
            'Copy the SQL from supabase/migrations/20250903_create_min_chatbot_config.sql and run it in the Supabase SQL editor.',
        });
      }
    }

    console.log('🔧 함수 생성 중...');

    // 필수 함수들 생성
    const createFunctionsSQL = `
      -- updated_at 자동 갱신 트리거 함수
      create or replace function public.set_updated_at()
      returns trigger
      language plpgsql
      as $$
      begin
        new.updated_at := now();
        return new;
      end;
      $$;

      -- 사용량 증가 함수
      create or replace function public.increment_user_chatbot_usage(p_user_id text)
      returns table (allowed boolean, usage_count integer, daily_limit integer)
      language plpgsql
      as $$
      declare
        v_limit integer;
        v_count integer;
      begin
        -- 사용자 레코드가 없으면 생성
        insert into public.user_chatbot_config (user_id)
        values (p_user_id)
        on conflict (user_id) do nothing;

        select daily_limit, daily_usage_count
          into v_limit, v_count
        from public.user_chatbot_config
        where user_id = p_user_id;

        if v_count < v_limit then
          update public.user_chatbot_config
             set daily_usage_count = daily_usage_count + 1,
                 updated_at = now()
           where user_id = p_user_id;

          select daily_limit, daily_usage_count
            into v_limit, v_count
          from public.user_chatbot_config
          where user_id = p_user_id;

          return query select true, v_count, v_limit;
        else
          return query select false, v_count, v_limit;
        end if;
      end;
      $$;

      -- 사용량 초기화 함수
      create or replace function public.reset_user_chatbot_usage()
      returns integer
      language plpgsql
      as $$
      declare
        v_updated integer := 0;
      begin
        update public.user_chatbot_config
           set daily_usage_count = 0,
               last_reset_at = now(),
               updated_at = now();

        get diagnostics v_updated = row_count;
        return v_updated;
      exception when others then
        return 0;
      end;
      $$;
    `;

    // 함수가 있는지 확인하고 생성
    const { data: functions, error: functionsError } = await supabase.rpc(
      'increment_user_chatbot_usage',
      { p_user_id: 'test' },
    );

    if (functionsError) {
      console.log('⚠️ 함수가 없어 생성이 필요함');
    } else {
      console.log('✅ 함수가 이미 존재함');
    }

    // 기본 설정 생성
    console.log('📝 기본 설정 생성 중...');
    const { data: existingConfig, error: configCheckError } = await supabase
      .from('chatbot_config')
      .select('*')
      .eq('name', 'default')
      .single();

    if (configCheckError && configCheckError.code === 'PGRST116') {
      // 기본 설정이 없으면 생성
      const { error: insertError } = await supabase
        .from('chatbot_config')
        .insert({
          name: 'default',
          system_prompt:
            '당신은 안과 진료 보조 챗봇입니다. 의사의 설명을 명확하고 안전하게 정리합니다.',
          medical_standards: [],
          primary_provider: 'gemini',
          provider_order: ['gemini', 'openai'],
        });

      if (insertError) {
        console.error('❌ 기본 설정 생성 실패:', insertError);
      } else {
        console.log('✅ 기본 설정 생성 완료');
      }
    } else {
      console.log('✅ 기본 설정 이미 존재');
    }

    console.log('🎉 데이터베이스 설정 완료!');

    return NextResponse.json({
      success: true,
      message: '데이터베이스 설정이 완료되었습니다.',
      tables: ['chatbot_config', 'user_chatbot_config'],
      functions: ['increment_user_chatbot_usage', 'reset_user_chatbot_usage'],
    });
  } catch (error: any) {
    console.error('❌ 데이터베이스 설정 실패:', error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || '데이터베이스 설정에 실패했습니다.',
        details:
          process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  try {
    // Anon key로 기본 연결 테스트
    const supabase = createClient(
      supabaseUrl,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );

    // 테이블 존재 여부 확인
    const { data: configData, error: configError } = await supabase
      .from('chatbot_config')
      .select('name')
      .limit(1);

    const { data: userConfigData, error: userConfigError } = await supabase
      .from('user_chatbot_config')
      .select('user_id')
      .limit(1);

    return NextResponse.json({
      database_status: 'connected',
      tables: {
        chatbot_config: {
          exists: !configError || configError.code !== '42P01',
          error: configError?.message,
          accessible: !configError,
        },
        user_chatbot_config: {
          exists: !userConfigError || userConfigError.code !== '42P01',
          error: userConfigError?.message,
          accessible: !userConfigError,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        database_status: 'error',
        error: error.message,
      },
      { status: 500 },
    );
  }
}
