"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, X, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useAdmin } from "@/hooks/use-admin";
import {
  createCartoon,
  uploadCartoonImage,
  updateCartoon,
} from "@/lib/supabase/cartoons";

// 사용 가능한 태그 정의
const AVAILABLE_SUB_SPECIALTIES = [
  '백내장', '녹내장', '망막', '각막', '소아안과', '성형안과', '근시교정'
];

const AVAILABLE_SYMPTOMS = [
  '시력저하', '눈부심', '야맹증', '복시', '안구건조', '충혈', '가려움', '이물감', '눈물과다'
];

interface UploadedImage {
  id: string;
  file: File;
  preview: string;
  order: number;
}

export default function NewCartoonPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const { isAdmin, isLoaded, user } = useAdmin();
  
  // 폼 데이터
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    isPublished: false,
  });
  const [selectedSubSpecialties, setSelectedSubSpecialties] = useState<string[]>([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [images, setImages] = useState<UploadedImage[]>([]);

  useEffect(() => {
    // Clerk admin 권한 확인
    console.log('🔐 새 만화 등록 페이지 권한 체크:', { isLoaded, isAdmin });
    
    if (isLoaded && !isAdmin) {
      console.log('❌ Admin 권한 없음 - /cartoons로 리다이렉트');
      router.push("/cartoons");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isAdmin]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: UploadedImage[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // 파일 크기 체크 (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name}은 5MB를 초과합니다.`);
        continue;
      }
      
      // 이미지 파일 체크
      if (!file.type.startsWith("image/")) {
        alert(`${file.name}은 이미지 파일이 아닙니다.`);
        continue;
      }
      
      // 최대 10개 체크
      if (images.length + newImages.length >= 10) {
        alert("최대 10개의 이미지만 업로드할 수 있습니다.");
        break;
      }
      
      try {
        // 이미지 미리보기 URL 생성
        const preview = URL.createObjectURL(file);
        
        const uploadedImage: UploadedImage = {
          id: `temp-${Date.now()}-${i}`,
          file,
          preview,
          order: images.length + newImages.length,
        };
        
        newImages.push(uploadedImage);
      } catch (error) {
        console.error("이미지 처리 실패:", error);
        alert(`${file.name} 처리에 실패했습니다.`);
      }
    }
    
    setImages([...images, ...newImages]);
  };

  const handleRemoveImage = (imageId: string) => {
    const imageToRemove = images.find(img => img.id === imageId);
    if (imageToRemove) {
      // 미리보기 URL 정리
      URL.revokeObjectURL(imageToRemove.preview);
    }
    
    // 이미지 제거하고 순서 재정렬
    setImages(prev => 
      prev.filter(img => img.id !== imageId)
        .map((img, index) => ({ ...img, order: index }))
    );
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) return;
    
    const newImages = [...images];
    const draggedImage = newImages[draggedIndex];
    
    // 이미지 순서 변경
    newImages.splice(draggedIndex, 1);
    newImages.splice(dropIndex, 0, draggedImage);
    
    // order 재정렬
    const reorderedImages = newImages.map((img, index) => ({
      ...img,
      order: index,
    }));
    
    setImages(reorderedImages);
    setDraggedIndex(null);
  };

  const toggleSubSpecialty = (specialty: string) => {
    setSelectedSubSpecialties(prev =>
      prev.includes(specialty)
        ? prev.filter(s => s !== specialty)
        : [...prev, specialty]
    );
  };

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 유효성 검사
    if (!formData.title.trim()) {
      alert("제목을 입력해주세요.");
      return;
    }
    
    if (images.length === 0) {
      alert("최소 1개 이상의 이미지를 업로드해주세요.");
      return;
    }
    
    if (selectedSubSpecialties.length === 0 && selectedSymptoms.length === 0) {
      alert("최소 1개 이상의 태그를 선택해주세요.");
      return;
    }

    if (!user?.id) {
      alert("사용자 정보를 확인할 수 없습니다. 다시 로그인해주세요.");
      return;
    }
    
    setLoading(true);
    
    try {
      console.log('📝 관리자 - 새 만화 생성 시작:', formData.title.trim());
      
      // 먼저 만화 레코드를 생성
      const newCartoon = await createCartoon({
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        sub_specialty: selectedSubSpecialties,
        symptom: selectedSymptoms,
        cartoons_url: [], // 이미지 업로드 후 업데이트
        is_public: formData.isPublished,
        created_by: user.id, // 현재 사용자 ID 추가
      });
      
      console.log('✅ 만화 레코드 생성 완료:', newCartoon.id);
      
      // 이미지 업로드
      console.log('🚀 이미지 업로드 프로세스 시작 - 전체 이미지 수:', images.length);
      const uploadedUrls: string[] = [];
      const uploadErrors: { index: number, fileName: string, error: any }[] = [];
      
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        let uploadSuccess = false;
        let retryCount = 0;
        const maxRetries = 2;
        
        while (!uploadSuccess && retryCount <= maxRetries) {
          try {
            const retryText = retryCount > 0 ? ` (재시도 ${retryCount}/${maxRetries})` : '';
            console.group(`🖼️ 이미지 업로드 진행 중: ${i + 1}/${images.length}${retryText}`);
            console.log('📁 파일 정보:', {
              name: image.file.name,
              size: `${(image.file.size / (1024 * 1024)).toFixed(2)} MB`,
              type: image.file.type,
              cartoonId: newCartoon.id,
              imageIndex: i,
              retryAttempt: retryCount
            });
            
            // 재시도 시 잠시 대기 (네트워크 이슈 방지)
            if (retryCount > 0) {
              console.log(`⏳ 재시도 전 대기 중... (${retryCount * 1000}ms)`);
              await new Promise(resolve => setTimeout(resolve, retryCount * 1000));
            }
            
            const imageUrl = await uploadCartoonImage(image.file, newCartoon.id, i);
            
            console.log('✅ 업로드 성공 - URL:', imageUrl);
            uploadedUrls.push(imageUrl);
            uploadSuccess = true;
            console.groupEnd();
            
          } catch (error) {
            retryCount++;
            console.error(`❌ 이미지 ${i + 1} 업로드 시도 ${retryCount} 실패:`, {
              fileName: image.file.name,
              fileSize: image.file.size,
              fileType: image.file.type,
              error: error,
              willRetry: retryCount <= maxRetries
            });
            
            // 에러 세부 정보 로깅
            if (error instanceof Error) {
              console.error('에러 상세:', {
                name: error.name,
                message: error.message,
                stack: error.stack?.substring(0, 200)
              });
            }
            
            // 최종 실패시에만 에러 목록에 추가
            if (retryCount > maxRetries) {
              uploadErrors.push({
                index: i,
                fileName: image.file.name,
                error: error
              });
              console.error(`❌ 이미지 ${i + 1} 최종 업로드 실패 (${maxRetries + 1}회 시도 후 포기)`);
            }
            
            console.groupEnd();
          }
        }
      }
      
      console.log('🎯 업로드 프로세스 완료 결과:', {
        총_이미지수: images.length,
        성공한_업로드: uploadedUrls.length,
        실패한_업로드: uploadErrors.length,
        실패_목록: uploadErrors.map(err => `${err.fileName} (인덱스: ${err.index})`)
      });
      
      // 업로드된 이미지 URL을 만화에 업데이트
      if (uploadedUrls.length > 0) {
        await updateCartoon(newCartoon.id, {
          cartoons_url: uploadedUrls,
        });
        console.log('✅ 이미지 URL 업데이트 완료:', uploadedUrls.length, '개');
      }
      
      // 미리보기 URL 정리
      images.forEach(img => URL.revokeObjectURL(img.preview));
      
      // 결과에 따른 메시지 표시
      if (uploadErrors.length === 0) {
        alert(`✅ 만화가 성공적으로 등록되었습니다! (이미지 ${uploadedUrls.length}개 모두 업로드 완료)`);
      } else if (uploadedUrls.length > 0) {
        const failedFileNames = uploadErrors.map(err => err.fileName).join(', ');
        alert(`⚠️ 만화가 등록되었지만 일부 이미지 업로드에 실패했습니다.\n\n✅ 성공: ${uploadedUrls.length}개\n❌ 실패: ${uploadErrors.length}개\n\n실패한 파일: ${failedFileNames}\n\n브라우저 개발자 도구(F12)의 콘솔을 확인하시면 자세한 에러 정보를 볼 수 있습니다.`);
      } else {
        const failedFileNames = uploadErrors.map(err => err.fileName).join(', ');
        alert(`❌ 만화는 등록되었지만 모든 이미지 업로드에 실패했습니다.\n\n실패한 파일: ${failedFileNames}\n\n브라우저 개발자 도구(F12)의 콘솔을 확인하신 후 다시 시도해주세요.`);
      }
      router.push("/cartoons/admin");
    } catch (error) {
      console.error("❌ 만화 등록 실패:", error);
      alert("만화 등록에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">새 만화 등록</h1>
          <p className="text-base text-slate-600 mt-1">안과 교육용 만화를 등록하세요</p>
        </div>
        <Link
          href="/cartoons/admin"
          className="flex items-center gap-2 h-11 px-5 text-base font-medium border border-slate-200 hover:bg-slate-50 rounded-lg transition-all duration-200"
        >
          <ArrowLeft className="w-5 h-5" />
          관리자 페이지로
        </Link>
      </div>

      {/* 등록 폼 */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 기본 정보 */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-gray-50">
            <CardTitle className="text-xl font-semibold text-slate-800">기본 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            <div>
              <Label htmlFor="title" className="text-base font-semibold text-slate-700">제목 *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="만화 제목을 입력하세요"
                maxLength={100}
                className="mt-2 h-12 text-base border-slate-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <Label htmlFor="description" className="text-base font-semibold text-slate-700">설명</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="만화에 대한 간단한 설명을 입력하세요"
                rows={3}
                maxLength={500}
                className="mt-2 text-base border-slate-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            
            <div className="flex items-center space-x-3 p-4 bg-slate-50 rounded-lg">
              <Switch
                id="isPublished"
                checked={formData.isPublished}
                onCheckedChange={(checked) => setFormData({ ...formData, isPublished: checked })}
              />
              <Label htmlFor="isPublished" className="text-base font-medium text-slate-700 cursor-pointer">즉시 게시</Label>
            </div>
          </CardContent>
        </Card>

        {/* 태그 선택 */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-gray-50">
            <CardTitle className="text-xl font-semibold text-slate-800">태그 선택 *</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            {/* 전문분야 태그 */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">전문분야</h3>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SUB_SPECIALTIES.map(specialty => (
                  <Badge
                    key={specialty}
                    variant={selectedSubSpecialties.includes(specialty) ? "default" : "outline"}
                    className={`cursor-pointer h-8 px-3 text-sm font-medium transition-all ${
                      selectedSubSpecialties.includes(specialty)
                        ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
                        : "hover:bg-slate-100 border-slate-300"
                    }`}
                    onClick={() => toggleSubSpecialty(specialty)}
                  >
                    {specialty}
                  </Badge>
                ))}
              </div>
            </div>

            {/* 증상 태그 */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">증상</h3>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SYMPTOMS.map(symptom => (
                  <Badge
                    key={symptom}
                    variant={selectedSymptoms.includes(symptom) ? "default" : "outline"}
                    className={`cursor-pointer h-8 px-3 text-sm font-medium transition-all ${
                      selectedSymptoms.includes(symptom)
                        ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
                        : "hover:bg-slate-100 border-slate-300"
                    }`}
                    onClick={() => toggleSymptom(symptom)}
                  >
                    {symptom}
                  </Badge>
                ))}
              </div>
            </div>
            
            {(selectedSubSpecialties.length > 0 || selectedSymptoms.length > 0) && (
              <div className="pt-4 border-t">
                <p className="text-sm font-medium text-slate-600">
                  선택된 태그: <span className="text-blue-600">
                    {[...selectedSubSpecialties, ...selectedSymptoms].join(", ")}
                  </span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 이미지 업로드 */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-gray-50">
            <CardTitle className="text-xl font-semibold text-slate-800">이미지 업로드 * (최대 10개)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            {/* 업로드 버튼 */}
            <div>
              <Label
                htmlFor="image-upload"
                className="cursor-pointer inline-flex items-center gap-2 h-11 px-5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
              >
                <Upload className="w-5 h-5" />
                이미지 선택
              </Label>
              <Input
                id="image-upload"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
              <p className="text-sm text-slate-600 mt-2">
                JPG, PNG 등의 이미지 파일 (최대 5MB)
              </p>
            </div>
            
            {/* 이미지 목록 */}
            {images.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-700">
                  업로드된 이미지 ({images.length}/10)
                </p>
                <div className="space-y-2">
                  {images.map((image, index) => (
                    <div
                      key={image.id}
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                      className="flex items-center gap-3 p-4 bg-white rounded-lg border border-slate-200 cursor-move hover:border-blue-300 hover:shadow-md transition-all duration-200"
                    >
                      <GripVertical className="w-4 h-4 text-slate-400" />
                      <div className="w-16 h-16 bg-slate-200 rounded overflow-hidden flex-shrink-0">
                        <img
                          src={image.preview}
                          alt={`이미지 ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">이미지 {index + 1}</p>
                        <p className="text-xs text-slate-500">
                          {image.file.name} ({(image.file.size / (1024 * 1024)).toFixed(2)} MB)
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveImage(image.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500">
                  드래그하여 순서를 변경할 수 있습니다.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 제출 버튼 */}
        <div className="flex justify-end gap-3">
          <Link href="/cartoons/admin">
            <Button 
              type="button" 
              variant="outline"
              className="h-11 px-5 text-base font-medium border-slate-200 hover:bg-slate-50"
            >
              취소
            </Button>
          </Link>
          <Button 
            type="submit" 
            disabled={loading}
            className="h-11 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "등록 중..." : "만화 등록"}
          </Button>
        </div>
      </form>
    </div>
  );
}