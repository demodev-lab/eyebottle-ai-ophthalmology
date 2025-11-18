import { createAdminClient } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = createAdminClient();
    const { id } = await params;

    // 현재 조회수 가져오기
    const { data: currentGuide, error: fetchError } = await supabase
      .from("patient_guides")
      .select("view_count")
      .eq("id", id)
      .single();

    if (fetchError) {
      console.error("Error fetching current view count:", fetchError);
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    // 조회수 증가
    const { error } = await supabase
      .from("patient_guides")
      .update({ view_count: (currentGuide.view_count || 0) + 1 })
      .eq("id", id);

    if (error) {
      console.error("Error incrementing view count:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
