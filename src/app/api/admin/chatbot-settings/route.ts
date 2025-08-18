import { NextRequest, NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";

// API 키를 환경변수에서 가져오기
const API_KEYS = {
  anthropic: process.env.ANTHROPIC_API_KEY,
  openai: process.env.OPENAI_API_KEY,
  gemini: process.env.GEMINI_API_KEY
};

export async function GET(_request: NextRequest) {
  try {
    // 사용자 인증
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 관리자 권한 확인
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const role = user.privateMetadata?.role as string | undefined;
    
    if (role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 현재 설정된 API provider 가져오기 (기본값: gemini)
    const provider = process.env.CHATBOT_API_PROVIDER || "gemini";
    
    // API 키가 설정되어 있는지 확인 (키 자체는 전송하지 않음)
    const hasApiKey = !!API_KEYS[provider as keyof typeof API_KEYS];
    
    // 시스템 프롬프트 가져오기
    const systemPrompt = process.env.CHATBOT_SYSTEM_PROMPT || "";

    return NextResponse.json({
      provider,
      hasApiKey,
      systemPrompt,
      availableProviders: Object.keys(API_KEYS).filter(key => !!API_KEYS[key as keyof typeof API_KEYS])
    });
  } catch (error) {
    console.error("Error fetching chatbot settings:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // 사용자 인증
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 관리자 권한 확인
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const role = user.privateMetadata?.role as string | undefined;
    
    if (role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { provider, systemPrompt: _systemPrompt } = body;

    // 실제 프로덕션에서는 이 설정들을 데이터베이스에 저장해야 함
    // 현재는 환경변수를 직접 수정할 수 없으므로 localStorage 사용을 유지
    // 하지만 API 키는 서버에서만 관리
    
    console.log("🔧 관리자가 챗봇 설정을 업데이트했습니다:", {
      userId,
      provider,
      timestamp: new Date().toISOString()
    });

    return NextResponse.json({
      success: true,
      message: "설정이 업데이트되었습니다. (주의: 실제 프로덕션에서는 데이터베이스에 저장되어야 합니다)"
    });
  } catch (error) {
    console.error("Error updating chatbot settings:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}