"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff,
  Download,
  LogOut,
  FilmIcon,
  ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAdmin } from "@/hooks/use-admin";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  getAllCartoons,
  updateCartoon,
  deleteCartoon,
} from "@/lib/supabase/cartoons";
import type { Tables } from "@/database.types";

type EyeCartoon = Tables<'eye_cartoons'>;

export default function AdminPage() {
  const router = useRouter();
  const [cartoons, setCartoons] = useState<EyeCartoon[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAdmin, isLoaded } = useAdmin();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCartoonId, setSelectedCartoonId] = useState<string | null>(null);

  useEffect(() => {
    // Clerk admin 권한 확인
    console.log('🔐 Admin 페이지 권한 체크:', { isLoaded, isAdmin });
    
    if (isLoaded && !isAdmin) {
      console.log('❌ Admin 권한 없음 - /cartoons로 리다이렉트');
      router.push("/cartoons");
      return;
    }

    if (isLoaded && isAdmin) {
      loadCartoons();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isAdmin]);

  const loadCartoons = async () => {
    setLoading(true);
    try {
      console.log('📚 관리자 - 전체 만화 로드 시작');
      // 모든 만화 로드 (게시/미게시 포함)
      const allCartoons = await getAllCartoons();
      setCartoons(allCartoons);
      console.log('✅ 관리자 - 전체 만화 로드 완료:', allCartoons.length, '개');
    } catch (error) {
      console.error("❌ 만화 로드 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (cartoonId: string, currentStatus: boolean) => {
    try {
      console.log('🔄 게시 상태 변경:', { cartoonId, currentStatus, newStatus: !currentStatus });
      await updateCartoon(cartoonId, {
        is_public: !currentStatus,
      });
      loadCartoons();
      console.log('✅ 게시 상태 변경 완료');
    } catch (error) {
      console.error("❌ 게시 상태 변경 실패:", error);
      alert("게시 상태 변경에 실패했습니다.");
    }
  };

  const handleDelete = async () => {
    if (!selectedCartoonId) return;

    try {
      console.log('🗑️ 관리자 - 만화 삭제 시작:', selectedCartoonId);
      await deleteCartoon(selectedCartoonId);
      setDeleteDialogOpen(false);
      setSelectedCartoonId(null);
      loadCartoons();
      console.log('✅ 관리자 - 만화 삭제 완료');
      alert("만화가 삭제되었습니다.");
    } catch (error) {
      console.error("❌ 만화 삭제 실패:", error);
      alert("만화 삭제에 실패했습니다.");
    }
  };

  const handleLogout = () => {
    // Clerk 로그아웃은 Clerk UI를 통해 처리
    router.push("/cartoons");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-slate-500">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-8">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">만화 관리</h1>
          <p className="text-sm text-slate-500 mt-1">안과 만화 콘텐츠를 관리하세요</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/cartoons">
            <Button 
              variant="outline"
              size="sm"
              className="border-slate-200 hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              갤러리로
            </Button>
          </Link>
          <Button 
            onClick={handleLogout} 
            variant="outline"
            size="sm"
            className="border-slate-200 hover:bg-slate-50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            로그아웃
          </Button>
          <Link href="/cartoons/admin/new">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              새 만화 추가
            </Button>
          </Link>
        </div>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border border-slate-200 bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              전체 만화
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-slate-900">
                {cartoons.length}
              </p>
              <FilmIcon className="w-5 h-5 text-slate-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-slate-200 bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              게시된 만화
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-slate-900">
                {cartoons.filter(c => c.is_public).length}
              </p>
              <Eye className="w-5 h-5 text-slate-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-slate-200 bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              총 조회수
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-slate-900">
                {cartoons.reduce((sum, c) => sum + (c.view_count || 0), 0).toLocaleString()}
              </p>
              <Eye className="w-5 h-5 text-slate-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-slate-200 bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              총 다운로드
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-slate-900">
                0
              </p>
              <Download className="w-5 h-5 text-slate-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 만화 목록 테이블 */}
      <Card className="border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200 bg-slate-50">
          <CardTitle className="text-lg font-semibold text-slate-800">만화 목록</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-slate-200">
                  <TableHead className="py-3 font-medium text-slate-700">제목</TableHead>
                  <TableHead className="py-3 font-medium text-slate-700">태그</TableHead>
                  <TableHead className="py-3 font-medium text-slate-700 text-center">상태</TableHead>
                  <TableHead className="py-3 font-medium text-slate-700 text-center">조회수</TableHead>
                  <TableHead className="py-3 font-medium text-slate-700">등록일</TableHead>
                  <TableHead className="py-3 font-medium text-slate-700 text-right">작업</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cartoons.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                      등록된 만화가 없습니다.
                    </TableCell>
                  </TableRow>
                ) : (
                  cartoons.map(cartoon => (
                    <TableRow key={cartoon.id} className="border-b border-slate-100">
                      <TableCell className="py-4">
                        <Link
                          href={`/cartoons/${cartoon.id}`}
                          className="font-medium text-slate-700 hover:text-blue-600 transition-colors"
                        >
                          {cartoon.title}
                        </Link>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {/* 전문분야 태그 1개 */}
                          {cartoon.sub_specialty && cartoon.sub_specialty.length > 0 && (
                            <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700 border-0">
                              {cartoon.sub_specialty[0]}
                            </Badge>
                          )}
                          {/* 증상 태그 1개 */}
                          {cartoon.symptom && cartoon.symptom.length > 0 && (
                            <Badge variant="secondary" className="text-xs bg-green-50 text-green-700 border-0">
                              {cartoon.symptom[0]}
                            </Badge>
                          )}
                          {/* 추가 태그 개수 */}
                          {(() => {
                            const totalTags = (cartoon.sub_specialty?.length || 0) + (cartoon.symptom?.length || 0);
                            const displayedTags = 
                              (cartoon.sub_specialty && cartoon.sub_specialty.length > 0 ? 1 : 0) + 
                              (cartoon.symptom && cartoon.symptom.length > 0 ? 1 : 0);
                            const remainingTags = totalTags - displayedTags;
                            
                            return remainingTags > 0 ? (
                              <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-600 border-0">
                                +{remainingTags}
                              </Badge>
                            ) : null;
                          })()}
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-center">
                        <Badge
                          variant={cartoon.is_public ? "default" : "secondary"}
                          className={cartoon.is_public ? "bg-green-100 text-green-700 border-0" : "bg-slate-100 text-slate-600 border-0"}
                        >
                          {cartoon.is_public ? "게시" : "미게시"}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-center text-slate-600">
                        {(cartoon.view_count || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="py-4 text-slate-600">{formatDate(cartoon.created_at)}</TableCell>
                      <TableCell className="py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleTogglePublish(cartoon.id, cartoon.is_public)}
                            className="h-8 w-8 hover:bg-slate-100"
                          >
                            {cartoon.is_public ? (
                              <EyeOff className="w-4 h-4 text-slate-500" />
                            ) : (
                              <Eye className="w-4 h-4 text-slate-500" />
                            )}
                          </Button>
                          <Link href={`/cartoons/admin/${cartoon.id}/edit`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-slate-100">
                              <Edit className="w-4 h-4 text-slate-500" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedCartoonId(cartoon.id);
                              setDeleteDialogOpen(true);
                            }}
                            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 삭제 확인 다이얼로그 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>만화 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 만화를 삭제하시겠습니까? 삭제된 만화는 복구할 수 없으며,
              관련된 모든 댓글도 함께 삭제됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}