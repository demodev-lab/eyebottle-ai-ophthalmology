# 환자 컨텍스트 분리 테스트 결과

## 변경 사항 요약
1. **patient-service.ts**: 
   - 자동 myopia_record 생성 코드 제거
   - guardian_name을 컨텍스트 마커로 활용 ('MYOCARE_CTX', 'EXAM_CTX')

2. **patients-context.ts**:
   - guardian_name 마커 또는 검사 기록 기반 필터링
   - MyoCare: MYOCARE_CTX 마커 또는 myopia_records 존재
   - exam-results: EXAM_CTX 마커 또는 exam_common 존재

3. **PatientFormModal.tsx**:
   - guardian_name 입력 필드 제거
   - guardian_phone만 남김

## 현재 데이터 상태
- 미분류: 11명
- Exam 환자: 6명  
- MyoCare 환자: 3명
- 양쪽 모두: 1명 (이동은 - chart_number: 2)

## 해결된 문제
1. ✅ 중복 myopia_record 생성 방지
2. ✅ MyoCare와 exam-results 환자 분리
3. ✅ 검사 기록 없는 환자도 목록 표시 가능
4. ✅ DB 스키마 변경 없이 구현

## 테스트 시나리오
1. MyoCare에서 새 환자 등록 → guardian_name='MYOCARE_CTX' 설정 확인
2. MyoCare 환자 목록에만 표시되는지 확인
3. exam-results에서는 표시 안 되는지 확인
4. 검사 데이터 입력 시 중복 레코드 생성 안 되는지 확인

## 향후 작업
- DB 쓰기 권한 획득 시:
  1. 빈 myopia_record 삭제 (id: 2be90ada-b0c9-4ab0-86e2-4bf8c078e2a9)
  2. 기존 환자들에게 적절한 컨텍스트 마커 설정
  3. 실제 guardian_name 데이터는 guardian_phone으로 백업