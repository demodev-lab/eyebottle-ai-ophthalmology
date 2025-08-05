import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { WebhookEvent } from '@clerk/nextjs/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(req: Request) {
  console.log('[Clerk Webhook] Received webhook request');
  
  try {
    // Get the headers
    const headerPayload = await headers();
    const svixId = headerPayload.get('svix-id');
    const svixTimestamp = headerPayload.get('svix-timestamp');
    const svixSignature = headerPayload.get('svix-signature');

    // If there are no headers, error out
    if (!svixId || !svixTimestamp || !svixSignature) {
      console.error('[Clerk Webhook] Missing svix headers');
      return new Response('Error occurred -- no svix headers', {
        status: 400,
      });
    }

    // Get the body
    const payload = await req.json();
    const body = JSON.stringify(payload);

    // Get the webhook secret from environment variables
    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('[Clerk Webhook] CLERK_WEBHOOK_SECRET not set');
      return new Response('Error occurred -- webhook secret not configured', {
        status: 500,
      });
    }

    // Create a new Svix instance with your secret
    const wh = new Webhook(webhookSecret);

    let evt: WebhookEvent;

    // Verify the payload with the headers
    try {
      evt = wh.verify(body, {
        'svix-id': svixId,
        'svix-timestamp': svixTimestamp,
        'svix-signature': svixSignature,
      }) as WebhookEvent;
    } catch (err) {
      console.error('[Clerk Webhook] Verification error:', err);
      return new Response('Error occurred during verification', {
        status: 400,
      });
    }

    // Get event type
    const { id } = evt.data;
    const eventType = evt.type;

    console.log(`[Clerk Webhook] Processing ${eventType} event for user ${id}`);

    // Create Supabase client
    const supabase = await createClient();

    // Handle the webhook events
    switch (eventType) {
      case 'user.created': {
        console.log('[Clerk Webhook] Processing user.created event');
        
        const userData = evt.data;
        
        // Extract user information
        const userEmail = userData.email_addresses?.[0]?.email_address || '';
        const userName = userData.first_name 
          ? `${userData.first_name}${userData.last_name ? ' ' + userData.last_name : ''}`
          : userData.username || '사용자';

        console.log(`[Clerk Webhook] Creating user: ${userName} (${userEmail})`);

        // Insert user into Supabase
        const { data: _data, error } = await supabase
          .from('users')
          .insert({
            clerk_user_id: userData.id,
            email: userEmail,
            user_name: userName,
            is_approved: false, // 기본값은 미승인
            created_at: new Date(userData.created_at).toISOString(),
            updated_at: new Date(userData.updated_at).toISOString(),
          })
          .select()
          .single();

        if (error) {
          console.error('[Clerk Webhook] Error creating user in Supabase:', error);
          // 이미 존재하는 사용자인 경우 업데이트 시도
          if (error.code === '23505') { // unique violation
            console.log('[Clerk Webhook] User already exists, attempting update');
            const { data: _updateData, error: updateError } = await supabase
              .from('users')
              .update({
                email: userEmail,
                user_name: userName,
                updated_at: new Date().toISOString(),
              })
              .eq('clerk_user_id', userData.id)
              .select()
              .single();

            if (updateError) {
              console.error('[Clerk Webhook] Error updating existing user:', updateError);
            } else {
              console.log('[Clerk Webhook] Successfully updated existing user');
            }
          }
        } else {
          console.log('[Clerk Webhook] Successfully created user in Supabase:', _data.id);
        }
        break;
      }

      case 'user.updated': {
        console.log('[Clerk Webhook] Processing user.updated event');
        
        const userData = evt.data;
        
        // Extract updated user information
        const userEmail = userData.email_addresses?.[0]?.email_address || '';
        const userName = userData.first_name 
          ? `${userData.first_name}${userData.last_name ? ' ' + userData.last_name : ''}`
          : userData.username || '사용자';

        console.log(`[Clerk Webhook] Updating user: ${userName} (${userEmail})`);

        // Update user in Supabase
        const { data: _data2, error } = await supabase
          .from('users')
          .update({
            email: userEmail,
            user_name: userName,
            updated_at: new Date(userData.updated_at).toISOString(),
          })
          .eq('clerk_user_id', userData.id)
          .select()
          .single();

        if (error) {
          console.error('[Clerk Webhook] Error updating user in Supabase:', error);
          // 사용자가 없는 경우 생성 시도
          if (error.code === 'PGRST116') { // not found
            console.log('[Clerk Webhook] User not found, attempting to create');
            const { data: _createData, error: createError } = await supabase
              .from('users')
              .insert({
                clerk_user_id: userData.id,
                email: userEmail,
                user_name: userName,
                is_approved: false,
                created_at: new Date(userData.created_at).toISOString(),
                updated_at: new Date(userData.updated_at).toISOString(),
              })
              .select()
              .single();

            if (createError) {
              console.error('[Clerk Webhook] Error creating user:', createError);
            } else {
              console.log('[Clerk Webhook] Successfully created user');
            }
          }
        } else {
          console.log('[Clerk Webhook] Successfully updated user in Supabase');
        }
        break;
      }

      case 'user.deleted': {
        console.log('[Clerk Webhook] Processing user.deleted event');
        
        // Soft delete or handle user deletion
        // 실제로는 사용자를 삭제하지 않고 is_active 같은 플래그를 사용하는 것이 좋습니다
        console.log(`[Clerk Webhook] User ${id} deleted event received`);
        // 필요한 경우 여기에 삭제 로직 추가
        break;
      }

      default: {
        console.log(`[Clerk Webhook] Unhandled webhook event type: ${eventType}`);
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error) {
    console.error('[Clerk Webhook] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}