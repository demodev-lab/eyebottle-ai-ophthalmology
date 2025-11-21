"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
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
  getCartoonById,
  updateCartoon,
  uploadCartoonImage,
  deleteCartoonImage,
} from "@/lib/supabase/cartoons";
import type { Tables } from "@/types/supabase";

type EyeCartoon = Tables<'eye_cartoons'>;

// 사용 가능한 태그 정의
const AVAILABLE_SUB_SPECIALTIES = [
  '백내장', '녹내장', '망막', '각막', '소아안과', '성형안과', '근시교정'
];

const AVAILABLE_SYMPTOMS = [
  '시력저하', '눈부심', '야맹증', '복시', '안구건조', '충혈', '가려움', '이물감', '눈물과다'
];

interface ExistingImage {
  id: string;
  url: string;
  order: number;
  isExisting: true;
}

interface NewImage {
  id: string;
  file: File;
  preview: string;
  order: number;
  isExisting: false;
}

type CartoonImage = ExistingImage | NewImage;

export default function EditCartoonPage() {
  const params = useParams();
  const router = useRouter();
  const cartoonId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const { isAdmin, isLoaded } = useAdmin();
  
  // 원본 만화 데이터
  const [cartoon, setCartoon] = useState<EyeCartoon | null>(null);
  
  // 폼 데이터
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    isPublished: false,
  });
  const [selectedSubSpecialties, setSelectedSubSpecialties] = useState<string[]>([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [images, setImages] = useState<CartoonImage[]>([]);

  useEffect(() => {
    // Clerk admin 권한 확인
    console.log('🔐 만화 편집 페이지 권한 체크:', { isLoaded, isAdmin });
    
    if (isLoaded && !isAdmin) {
      console.log('❌ Admin 권한 없음 - /cartoons로 리다이렉트');
      router.push("/cartoons");
      return;
    }

    if (isLoaded && isAdmin) {
      loadCartoon();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isAdmin, cartoonId]);

  const loadCartoon = async () => {
    setLoading(true);
    try {
      console.log('📖 만화 편집 - 데이터 로드 시작:', cartoonId);
      
      const cartoonData = await getCartoonById(cartoonId);
      if (!cartoonData) {
        console.log('❌ 만화를 찾을 수 없음, admin 페이지로 리다이렉트');
        router.push("/cartoons/admin");
        return;
      }
      
      setCartoon(cartoonData);
      setFormData({
        title: cartoonData.title,
        description: cartoonData.description || "",
        isPublished: cartoonData.is_public,
      });
      setSelectedSubSpecialties(cartoonData.sub_specialty || []);
      setSelectedSymptoms(cartoonData.symptom || []);
      
      // 기존 이미지 설정
      const existingImages: ExistingImage[] = (cartoonData.cartoons_url || []).map((url, index) => ({
        id: `existing-${index}`,
        url,
        order: index,
        isExisting: true,
      }));
      setImages(existingImages);
      
      console.log('✅ 만화 편집 - 데이터 로드 완료:', cartoonData.title);
    } catch (error) {
      console.error("❌ 만화 로드 실패:", error);
      router.push("/cartoons/admin");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: NewImage[] = [];
    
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
        
        const newImage: NewImage = {
          id: `new-${Date.now()}-${i}`,
          file,
          preview,
          order: images.length + newImages.length,
          isExisting: false,
        };
        
        newImages.push(newImage);
      } catch (error) {
        console.error("이미지 처리 실패:", error);
        alert(`${file.name} 처리에 실패했습니다.`);
      }
    }
    
    setImages([...images, ...newImages]);
  };

  const handleRemoveImage = async (imageId: string) => {
    const imageToRemove = images.find(img => img.id === imageId);
    if (!imageToRemove) return;
    
    // 기존 이미지인 경우 Supabase에서 삭제
    if (imageToRemove.isExisting) {
      try {
        await deleteCartoonImage(imageToRemove.url);
        console.log('✅ 기존 이미지 삭제 완료:', imageToRemove.url);
      } catch (error) {
        console.error('❌ 기존 이미지 삭제 실패:', error);
        // 삭제 실패해도 UI에서는 제거
      }
    } else {
      // 새 이미지인 경우 미리보기 URL 정리
      if ('preview' in imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }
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
      alert("최소 1개 이상의 이미지가 필요합니다.");
      return;
    }
    
    if (selectedSubSpecialties.length === 0 && selectedSymptoms.length === 0) {
      alert("최소 1개 이상의 태그를 선택해주세요.");
      return;
    }
    
    setSaving(true);
    
    try {
      console.log('✏️ 관리자 - 만화 수정 시작:', cartoonId);
      
      // 새 이미지 업로드
      const uploadedUrls: string[] = [];
      const newImages = images.filter(img => !img.isExisting) as NewImage[];
      
      for (let i = 0; i < newImages.length; i++) {
        const image = newImages[i];
        try {
          console.log(`🖼️ 새 이미지 업로드 중 ${i + 1}/${newImages.length}:`, image.file.name);
          const imageUrl = await uploadCartoonImage(image.file, cartoonId, Date.now() + i);
          uploadedUrls.push(imageUrl);
        } catch (error) {
          console.error(`❌ 이미지 ${i + 1} 업로드 실패:`, error);
          // 일부 이미지 업로드가 실패해도 계속 진행
        }
      }
      
      // 최종 이미지 URL 배열 구성 (기존 + 새로 업로드)
      const existingUrls = images
        .filter(img => img.isExisting)
        .sort((a, b) => a.order - b.order)
        .map(img => (img as ExistingImage).url);
      
      const allImageUrls = [...existingUrls, ...uploadedUrls];
      
      // 만화 정보 업데이트
      await updateCartoon(cartoonId, {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        sub_specialty: selectedSubSpecialties,
        symptom: selectedSymptoms,
        cartoons_url: allImageUrls,
        is_public: formData.isPublished,
      });
      
      console.log('✅ 만화 수정 완료:', cartoonId);
      
      // 새 이미지 미리보기 URL 정리
      newImages.forEach(img => URL.revokeObjectURL(img.preview));
      
      alert(`만화가 수정되었습니다. (새 이미지 ${uploadedUrls.length}개 추가)`);
      router.push("/cartoons/admin");
    } catch (error) {
      console.error("❌ 만화 수정 실패:", error);
      alert("만화 수정에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-slate-500">로딩 중...</div>
      </div>
    );
  }

  if (!cartoon) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">만화 편집</h1>
          <p className="text-base text-slate-600 mt-1">{cartoon.title}</p>
        </div>
        <Link
          href="/cartoons/admin"
          className="flex items-center gap-2 h-11 px-5 text-base font-medium border border-slate-200 hover:bg-slate-50 rounded-lg transition-all duration-200"
        >
          <ArrowLeft className="w-5 h-5" />
          관리자 페이지로
        </Link>
      </div>

      {/* 편집 폼 */}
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
              <Label htmlFor="isPublished" className="text-base font-medium text-slate-700 cursor-pointer">게시</Label>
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

        {/* 이미지 관리 */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-gray-50">
            <CardTitle className="text-xl font-semibold text-slate-800">이미지 관리 * (최대 10개)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            {/* 새 이미지 업로드 버튼 */}
            <div>
              <Label
                htmlFor="image-upload"
                className="cursor-pointer inline-flex items-center gap-2 h-11 px-5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
              >
                <Upload className="w-5 h-5" />
                새 이미지 추가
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
                  이미지 목록 ({images.length}/10)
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
                          src={image.isExisting ? image.url : (image as NewImage).preview}
                          alt={`이미지 ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          이미지 {index + 1} {image.isExisting ? '(기존)' : '(새)'}
                        </p>
                        {image.isExisting ? (
                          <p className="text-xs text-slate-500">기존 이미지</p>
                        ) : (
                          <p className="text-xs text-slate-500">
                            {(image as NewImage).file.name} ({((image as NewImage).file.size / (1024 * 1024)).toFixed(2)} MB)
                          </p>
                        )}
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
            disabled={saving}
            className="h-11 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "저장 중..." : "수정 완료"}
          </Button>
        </div>
      </form>
    </div>
  );
}