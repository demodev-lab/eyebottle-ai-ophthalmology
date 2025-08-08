"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { CartoonComment } from "@/types/cartoon";
import { createComment, deleteComment } from "@/lib/cartoon-storage";

interface CommentSectionProps {
  cartoonId: string;
  comments: CartoonComment[];
  onCommentsUpdate: (comments: CartoonComment[]) => void;
  isAdminAuth: boolean;
}

export function CommentSection({ 
  cartoonId, 
  comments, 
  onCommentsUpdate,
  isAdminAuth 
}: CommentSectionProps) {
  const [commentForm, setCommentForm] = useState({
    nickname: "",
    content: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!commentForm.nickname.trim() || !commentForm.content.trim()) {
      alert("닉네임과 내용을 모두 입력해주세요.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const newComment = createComment({
        cartoon_id: cartoonId,
        nickname: commentForm.nickname.trim(),
        content: commentForm.content.trim(),
      });
      
      onCommentsUpdate([newComment, ...comments]);
      setCommentForm({ nickname: "", content: "" });
      alert("댓글이 등록되었습니다.");
    } catch (error) {
      console.error("댓글 등록 실패:", error);
      alert("댓글 등록에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (commentId: string) => {
    if (!confirm("댓글을 삭제하시겠습니까?")) return;
    
    try {
      deleteComment(commentId);
      onCommentsUpdate(comments.filter(c => c.id !== commentId));
    } catch (error) {
      console.error("댓글 삭제 실패:", error);
      alert("댓글 삭제에 실패했습니다.");
    }
  };

  return (
    <Card className="border-0 shadow-xl bg-white comment-section print:hidden">
      <CardContent className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-slate-600" />
            댓글 ({comments.length})
          </h3>
        </div>
        
        <Separator />
        
        {/* 댓글 작성 폼 */}
        <form onSubmit={handleSubmit} className="space-y-4 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 p-6 rounded-2xl border border-blue-100">
          <div>
            <Label htmlFor="nickname" className="text-base font-semibold text-slate-700">닉네임</Label>
            <Input
              id="nickname"
              value={commentForm.nickname}
              onChange={(e) => setCommentForm({ ...commentForm, nickname: e.target.value })}
              placeholder="닉네임을 입력하세요"
              maxLength={20}
              className="mt-2 h-12 text-base border-slate-200 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <Label htmlFor="content" className="text-base font-semibold text-slate-700">내용</Label>
            <Textarea
              id="content"
              value={commentForm.content}
              onChange={(e) => setCommentForm({ ...commentForm, content: e.target.value })}
              placeholder="댓글을 입력하세요"
              rows={3}
              maxLength={500}
              className="mt-2 text-base border-slate-200 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200"
          >
            {isSubmitting ? "등록 중..." : "댓글 등록"}
          </Button>
        </form>
        
        <Separator />
        
        {/* 댓글 목록 */}
        <div className="space-y-4">
          {comments.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-base">첫 번째 댓글을 남겨주세요!</p>
            </div>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="bg-white rounded-xl p-6 hover:shadow-md transition-all duration-300 border border-slate-100">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <p className="font-bold text-base text-slate-800">{comment.nickname}</p>
                      <p className="text-sm text-slate-500">
                        {new Date(comment.created_at).toLocaleString('ko-KR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <p className="text-base text-slate-700 leading-relaxed">{comment.content}</p>
                  </div>
                  {isAdminAuth && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(comment.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-4"
                    >
                      삭제
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}