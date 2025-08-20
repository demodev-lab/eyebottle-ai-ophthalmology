import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { calculateSE } from '@/lib/calculations';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

// MyopiaVisit 타입 정의
interface MyopiaVisit {
  id: string;
  exam_date: string;
  exam_age?: number;
  myopia_exams?: Array<{
    eye_type: string;
    sphere?: number;
    cylinder?: number;
    axial_length?: number;
  }>;
}

// 한글 지원을 위한 Noto Sans KR 폰트 등록
Font.register({
  family: 'NotoSansKR',
  fonts: [
    {
      src: 'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-kr@5.0.0/files/noto-sans-kr-korean-400-normal.woff',
      fontWeight: 400,
    },
    {
      src: 'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-kr@5.0.0/files/noto-sans-kr-korean-700-normal.woff',
      fontWeight: 700,
    },
  ],
});

// 폰트 하이픈 설정 비활성화 (한글 깨짐 방지)
Font.registerHyphenationCallback(word => [word])

// PDF 스타일
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'NotoSansKR',
    fontSize: 11,
    backgroundColor: '#ffffff',
  },
  header: {
    marginBottom: 30,
    borderBottom: '2px solid #3b82f6',
    paddingBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1e293b',
    backgroundColor: '#f1f5f9',
    padding: 8,
    borderLeft: '3px solid #3b82f6',
  },
  patientInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
    backgroundColor: '#f8fafc',
    padding: 15,
    borderRadius: 5,
  },
  patientItem: {
    width: '50%',
    marginBottom: 8,
  },
  label: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 2,
  },
  value: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  progressCard: {
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 5,
    padding: 15,
    marginBottom: 15,
  },
  riskBadge: {
    padding: '4px 12px',
    borderRadius: 15,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  progressGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressItem: {
    width: '48%',
  },
  table: {
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 10,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #e2e8f0',
  },
  tableCell: {
    padding: 8,
    fontSize: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTop: '1px solid #e2e8f0',
    paddingTop: 15,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBox: {
    width: 35,
    height: 35,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footerInfo: {
    fontSize: 9,
    color: '#64748b',
  },
  chartPlaceholder: {
    height: 120,
    backgroundColor: '#f1f5f9',
    borderRadius: 5,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  chartText: {
    fontSize: 10,
    color: '#64748b',
  },
});

interface MyoCarePDFProps {
  patient: {
    patient_name: string;
    birth_date: string;
    patient_number: string;
  };
  visits: MyopiaVisit[];
  progression?: {
    se_od?: number;
    se_os?: number;
    al_od?: number;
    al_os?: number;
    riskLevel: string;
  };
  treatmentMethod?: string;
  chartSummary?: {
    latestSE: {
      od: number | null;
      os: number | null;
    };
    latestAL: {
      od: number | null;
      os: number | null;
    };
    totalVisits: number;
    dateRange: {
      first: string;
      latest: string;
    } | null;
    riskAssessment: {
      seOdRisk: string;
      seOsRisk: string;
      alOdRisk: string;
      alOsRisk: string;
    };
  };
}

const TREATMENT_METHOD_LABELS: Record<string, string> = {
  'atropine_0.01': '아트로핀 0.01%',
  'atropine_0.025': '아트로핀 0.025%',
  'atropine_0.05': '아트로핀 0.05%',
  'orthokeratology': '드림렌즈',
  'peripheral_defocus': '주변부 디포커스 안경',
  'multifocal_soft': '멀티포컬 소프트렌즈',
  'myopia_control': '근시 조절 안경',
  'red_light': '레드라이트 치료',
  'combination': '복합 치료'
};

const getRiskColor = (level: string): string => {
  switch (level) {
    case 'RED': return '#dc2626';
    case 'YELLOW': return '#f59e0b';
    default: return '#10b981';
  }
};

const getRiskText = (level: string): string => {
  switch (level) {
    case 'RED': return '위험';
    case 'YELLOW': return '주의';
    default: return '양호';
  }
};

export const MyoCarePDF: React.FC<MyoCarePDFProps> = ({ 
  patient, 
  visits, 
  progression,
  treatmentMethod,
  chartSummary
}) => {
  const latestVisit = visits[0];
  const printDate = format(new Date(), 'yyyy년 MM월 dd일', { locale: ko });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* 헤더 */}
        <View style={styles.header}>
          <Text style={styles.title}>근시 진행 관리 보고서</Text>
          <Text style={styles.subtitle}>MyoCare Progress Report</Text>
        </View>

        {/* 환자 정보 */}
        <View style={styles.patientInfo}>
          <View style={styles.patientItem}>
            <Text style={styles.label}>환자명</Text>
            <Text style={styles.value}>{patient.patient_name}</Text>
          </View>
          <View style={styles.patientItem}>
            <Text style={styles.label}>생년월일</Text>
            <Text style={styles.value}>{patient.birth_date}</Text>
          </View>
          <View style={styles.patientItem}>
            <Text style={styles.label}>환자번호</Text>
            <Text style={styles.value}>{patient.patient_number}</Text>
          </View>
          <View style={styles.patientItem}>
            <Text style={styles.label}>최근 검사일</Text>
            <Text style={styles.value}>{latestVisit?.exam_date || '-'}</Text>
          </View>
        </View>

        {/* 진행 상태 */}
        {progression && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>진행 상태 요약</Text>
            <View style={styles.progressCard}>
              <View style={{
                ...styles.riskBadge,
                backgroundColor: getRiskColor(progression.riskLevel) + '20',
                borderColor: getRiskColor(progression.riskLevel),
                borderWidth: 1,
                color: getRiskColor(progression.riskLevel),
                alignSelf: 'flex-start',
              }}>
                <Text>위험도: {getRiskText(progression.riskLevel)}</Text>
              </View>
              
              <View style={styles.progressGrid}>
                <View style={styles.progressItem}>
                  <Text style={styles.label}>SE 진행속도 (D/year)</Text>
                  {progression.se_od !== undefined && (
                    <Text style={styles.value}>우안: {progression.se_od.toFixed(2)}</Text>
                  )}
                  {progression.se_os !== undefined && (
                    <Text style={styles.value}>좌안: {progression.se_os.toFixed(2)}</Text>
                  )}
                </View>
                <View style={styles.progressItem}>
                  <Text style={styles.label}>AL 진행속도 (mm/year)</Text>
                  {progression.al_od !== undefined && (
                    <Text style={styles.value}>우안: {progression.al_od.toFixed(2)}</Text>
                  )}
                  {progression.al_os !== undefined && (
                    <Text style={styles.value}>좌안: {progression.al_os.toFixed(2)}</Text>
                  )}
                </View>
              </View>
            </View>
          </View>
        )}

        {/* 치료 방법 */}
        {treatmentMethod && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>현재 치료 방법</Text>
            <Text style={{ fontSize: 12, marginTop: 5 }}>
              {TREATMENT_METHOD_LABELS[treatmentMethod] || treatmentMethod}
            </Text>
          </View>
        )}

        {/* 검사 기록 테이블 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>검사 기록</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCell, { width: '15%' }]}>검사일</Text>
              <Text style={[styles.tableCell, { width: '10%' }]}>나이</Text>
              <Text style={[styles.tableCell, { width: '20%' }]}>우안 SE</Text>
              <Text style={[styles.tableCell, { width: '20%' }]}>좌안 SE</Text>
              <Text style={[styles.tableCell, { width: '17.5%' }]}>우안 AL</Text>
              <Text style={[styles.tableCell, { width: '17.5%' }]}>좌안 AL</Text>
            </View>
            {visits.slice(0, 10).map((visit, index) => {
              const odData = visit.myopia_exams?.find(e => e.eye_type === 'od');
              const osData = visit.myopia_exams?.find(e => e.eye_type === 'os');
              const odSE = odData ? calculateSE(odData.sphere ?? 0, odData.cylinder ?? 0) : undefined;
              const osSE = osData ? calculateSE(osData.sphere ?? 0, osData.cylinder ?? 0) : undefined;
              
              return (
                <View key={visit.id} style={[styles.tableRow, { backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc' }]}>
                  <Text style={[styles.tableCell, { width: '15%' }]}>{visit.exam_date}</Text>
                  <Text style={[styles.tableCell, { width: '10%' }]}>{visit.exam_age?.toFixed(1)}세</Text>
                  <Text style={[styles.tableCell, { width: '20%' }]}>{odSE?.toFixed(2) || '-'}</Text>
                  <Text style={[styles.tableCell, { width: '20%' }]}>{osSE?.toFixed(2) || '-'}</Text>
                  <Text style={[styles.tableCell, { width: '17.5%' }]}>{odData?.axial_length?.toFixed(2) || '-'}</Text>
                  <Text style={[styles.tableCell, { width: '17.5%' }]}>{osData?.axial_length?.toFixed(2) || '-'}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* 진행 추세 요약 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>진행 추세 요약</Text>
          
          {/* 차트 데이터 요약 */}
          {chartSummary && (
            <View style={styles.progressCard}>
              <Text style={{fontSize: 11, marginBottom: 8, fontWeight: 'bold'}}>검사 기간: {chartSummary.dateRange?.first} ~ {chartSummary.dateRange?.latest} (총 {chartSummary.totalVisits}회)</Text>
              
              <View style={styles.progressGrid}>
                <View style={styles.progressItem}>
                  <Text style={{...styles.label, fontSize: 10, fontWeight: 'bold'}}>최근 SE 값 (D)</Text>
                  <Text style={styles.value}>우안: {chartSummary.latestSE.od?.toFixed(2) || '-'} 
                    <Text style={{color: getRiskColor(chartSummary.riskAssessment.seOdRisk), fontSize: 9}}> ({getRiskText(chartSummary.riskAssessment.seOdRisk)})</Text>
                  </Text>
                  <Text style={styles.value}>좌안: {chartSummary.latestSE.os?.toFixed(2) || '-'} 
                    <Text style={{color: getRiskColor(chartSummary.riskAssessment.seOsRisk), fontSize: 9}}> ({getRiskText(chartSummary.riskAssessment.seOsRisk)})</Text>
                  </Text>
                </View>
                <View style={styles.progressItem}>
                  <Text style={{...styles.label, fontSize: 10, fontWeight: 'bold'}}>최근 AL 값 (mm)</Text>
                  <Text style={styles.value}>우안: {chartSummary.latestAL.od?.toFixed(2) || '-'}
                    <Text style={{color: getRiskColor(chartSummary.riskAssessment.alOdRisk), fontSize: 9}}> ({getRiskText(chartSummary.riskAssessment.alOdRisk)})</Text>
                  </Text>
                  <Text style={styles.value}>좌안: {chartSummary.latestAL.os?.toFixed(2) || '-'}
                    <Text style={{color: getRiskColor(chartSummary.riskAssessment.alOsRisk), fontSize: 9}}> ({getRiskText(chartSummary.riskAssessment.alOsRisk)})</Text>
                  </Text>
                </View>
              </View>
              
              {/* 진행 속도 정보 */}
              {progression && (
                <View style={{marginTop: 12}}>
                  <Text style={{fontSize: 10, marginBottom: 6, fontWeight: 'bold'}}>최근 검사 간 진행 속도 (연간)</Text>
                  <View style={styles.progressGrid}>
                    <View style={styles.progressItem}>
                      <Text style={styles.label}>SE 변화량</Text>
                      {progression.se_od !== undefined && (
                        <Text style={styles.value}>우안: {progression.se_od > 0 ? '+' : ''}{progression.se_od.toFixed(2)}D/년</Text>
                      )}
                      {progression.se_os !== undefined && (
                        <Text style={styles.value}>좌안: {progression.se_os > 0 ? '+' : ''}{progression.se_os.toFixed(2)}D/년</Text>
                      )}
                    </View>
                    <View style={styles.progressItem}>
                      <Text style={styles.label}>AL 변화량</Text>
                      {progression.al_od !== undefined && (
                        <Text style={styles.value}>우안: {progression.al_od > 0 ? '+' : ''}{progression.al_od.toFixed(2)}mm/년</Text>
                      )}
                      {progression.al_os !== undefined && (
                        <Text style={styles.value}>좌안: {progression.al_os > 0 ? '+' : ''}{progression.al_os.toFixed(2)}mm/년</Text>
                      )}
                    </View>
                  </View>
                </View>
              )}
              
              <Text style={{fontSize: 9, marginTop: 8, color: '#64748b', textAlign: 'center'}}>※ 상세한 그래프와 추세 분석은 웹 화면에서 확인하세요</Text>
            </View>
          )}

          {/* 기본 fallback - chartSummary가 없는 경우 */}
          {!chartSummary && progression && (
            <View style={styles.progressCard}>
              <Text style={{fontSize: 10, marginBottom: 8}}>최근 검사 간 진행 속도 (연간)</Text>
              <View style={styles.progressGrid}>
                <View style={styles.progressItem}>
                  <Text style={styles.label}>SE 변화량</Text>
                  {progression.se_od !== undefined && (
                    <Text style={styles.value}>우안: {progression.se_od > 0 ? '+' : ''}{progression.se_od.toFixed(2)}D/년</Text>
                  )}
                  {progression.se_os !== undefined && (
                    <Text style={styles.value}>좌안: {progression.se_os > 0 ? '+' : ''}{progression.se_os.toFixed(2)}D/년</Text>
                  )}
                </View>
                <View style={styles.progressItem}>
                  <Text style={styles.label}>AL 변화량</Text>
                  {progression.al_od !== undefined && (
                    <Text style={styles.value}>우안: {progression.al_od > 0 ? '+' : ''}{progression.al_od.toFixed(2)}mm/년</Text>
                  )}
                  {progression.al_os !== undefined && (
                    <Text style={styles.value}>좌안: {progression.al_os > 0 ? '+' : ''}{progression.al_os.toFixed(2)}mm/년</Text>
                  )}
                </View>
              </View>
              <Text style={{fontSize: 9, marginTop: 8, color: '#64748b', textAlign: 'center'}}>※ 상세한 그래프는 웹 화면에서 확인하세요</Text>
            </View>
          )}

          {/* 검사 기록이 부족한 경우 */}
          {!chartSummary && !progression && (
            <View style={styles.chartPlaceholder}>
              <Text style={styles.chartText}>진행 속도 계산을 위해서는 최소 2회 이상의 검사 기록이 필요합니다.</Text>
              <Text style={{...styles.chartText, marginTop: 4}}>※ 상세한 그래프는 웹 화면에서 확인하세요</Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.logo}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>아</Text>
            </View>
            <View>
              <Text style={{ fontSize: 12, fontWeight: 'bold' }}>아이보틀 근시진행관리 시스템</Text>
              <Text style={styles.footerInfo}>eyebottle.kr</Text>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.footerInfo}>발행일: {printDate}</Text>
            <Text style={styles.footerInfo}>© 2025 Eyebottle. All rights reserved.</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};