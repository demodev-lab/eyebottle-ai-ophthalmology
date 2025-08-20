// 의료 검진 결과 PDF 생성 컴포넌트
import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image, Font } from '@react-pdf/renderer';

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

// PDF 스타일 정의
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 15,
    fontFamily: 'NotoSansKR',
    fontSize: 9,
    lineHeight: 1.3,
  },
  header: {
    textAlign: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 3,
    padding: 2,
  },
  subtitle: {
    fontSize: 9,
    color: '#666666',
    padding: 2,
  },
  summaryBox: {
    backgroundColor: '#f8f9fa',
    border: '1px solid #e9ecef',
    borderRadius: 3,
    padding: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 5,
    marginTop: 10,
    padding: 2,
  },
  summaryTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 4,
    padding: 2,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  bulletText: {
    marginLeft: 8,
    flex: 1,
    fontSize: 9,
    padding: 2,
  },
  patientInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
    padding: 4,
  },
  patientItem: {
    width: '50%',
    marginBottom: 2,
    fontSize: 9,
    padding: 2,
  },
  table: {
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#000000',
    marginBottom: 6,
  },
  tableRow: {
    margin: 'auto',
    flexDirection: 'row',
  },
  tableHeader: {
    backgroundColor: '#f1f3f4',
  },
  tableCell: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#000000',
    padding: 5,
    textAlign: 'center',
    fontSize: 8,
  },
  tableCellLeft: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#000000',
    padding: 5,
    textAlign: 'left',
    fontSize: 8,
  },
  footer: {
    position: 'absolute',
    bottom: 15,
    left: 15,
    right: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTop: '1px solid #e9ecef',
    paddingTop: 6,
  },
  clinicInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  clinicLogo: {
    width: 25,
    height: 25,
    marginRight: 6,
  },
  clinicText: {
    fontSize: 8,
    lineHeight: 1.2,
    fontFamily: 'NotoSansKR',
    padding: 2,
  },
  issueDate: {
    fontSize: 8,
    color: '#666666',
    textAlign: 'right',
    padding: 2,
  },
});

// 당뇨망막병증 PDF
interface DiabeticReportData {
  name: string;
  examDate: string;
  birthDate: string;
  doctorName?: string;
  summary: {
    stage: string;
    followUp: string;
  };
  vision: {
    od: { naked: string; corrected: string };
    os: { naked: string; corrected: string };
  };
  iop: {
    od: string;
    os: string;
  };
  fundus: {
    od: { stage: string; additional: string };
    os: { stage: string; additional: string };
  };
}

export const DiabeticReportPDF = ({ data }: { data: DiabeticReportData }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.title}>당뇨망막병증 검진 결과 안내</Text>
        <Text style={styles.subtitle}>검사일: {data.examDate}</Text>
      </View>

      {/* 요약 */}
      <View style={styles.summaryBox}>
        <Text style={styles.summaryTitle}>요약</Text>
        <View style={styles.bulletPoint}>
          <Text>•</Text>
          <Text style={styles.bulletText}>현재 단계: {data.fundus.od.stage} / {data.fundus.os.stage}</Text>
        </View>
        <View style={styles.bulletPoint}>
          <Text>•</Text>
          <Text style={styles.bulletText}>혈당·혈압·지질을 꾸준히 관리하시면 진행을 늦출 수 있습니다.</Text>
        </View>
        <View style={styles.bulletPoint}>
          <Text>•</Text>
          <Text style={styles.bulletText}>{data.summary.followUp} 후 안저 검사를 통해 변화 여부를 다시 확인하세요.</Text>
        </View>
      </View>

      {/* 환자 정보 */}
      <View style={styles.patientInfo}>
        <View style={styles.patientItem}>
          <Text>환자: {data.name}</Text>
        </View>
        <View style={styles.patientItem}>
          <Text>생년월일: {data.birthDate}</Text>
        </View>
        <View style={styles.patientItem}>
          <Text>검사일: {data.examDate}</Text>
        </View>
        <View style={styles.patientItem}>
          <Text>담당의: {data.doctorName || '미입력'}</Text>
        </View>
      </View>

      {/* 시력 & 안압 */}
      <Text style={styles.sectionTitle}>1. 시력 & 안압</Text>
      
      {/* 시력 테이블 */}
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.tableCell, { width: '20%' }]}>시력</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>나안</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>교정</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '20%' }]}>우안</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.od.naked}</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.od.corrected}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '20%' }]}>좌안</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.os.naked}</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.os.corrected}</Text>
        </View>
      </View>

      {/* 안압 테이블 */}
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.tableCell, { width: '50%' }]}>안압 (mmHg)</Text>
          <Text style={[styles.tableCell, { width: '50%' }]}>결과</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '50%' }]}>우안</Text>
          <Text style={[styles.tableCell, { width: '50%' }]}>{data.iop.od}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '50%' }]}>좌안</Text>
          <Text style={[styles.tableCell, { width: '50%' }]}>{data.iop.os}</Text>
        </View>
      </View>

      {/* 안저 검사 */}
      <Text style={styles.sectionTitle}>2. 안저 검사</Text>
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.tableCell, { width: '30%' }]}>부위</Text>
          <Text style={[styles.tableCell, { width: '70%' }]}>단계</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '30%' }]}>우안</Text>
          <Text style={[styles.tableCell, { width: '70%' }]}>{data.fundus.od.stage}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '30%' }]}>좌안</Text>
          <Text style={[styles.tableCell, { width: '70%' }]}>{data.fundus.os.stage}</Text>
        </View>
      </View>

      {/* 권고 사항 */}
      <Text style={styles.sectionTitle}>3. 권고 사항</Text>
      <View style={styles.bulletPoint}>
        <Text>1.</Text>
        <Text style={styles.bulletText}>혈당·혈압·지질을 목표 범위로 관리하세요.</Text>
      </View>
      <View style={styles.bulletPoint}>
        <Text>2.</Text>
        <Text style={styles.bulletText}>{data.summary.followUp} 후 안저 검사를 예약해 진행 여부를 확인하세요.</Text>
      </View>
      <View style={styles.bulletPoint}>
        <Text>3.</Text>
        <Text style={styles.bulletText}>시력 저하·비문증·광시증이 나타나면 즉시 내원하세요.</Text>
      </View>

      {/* 푸터 */}
      <View style={styles.footer}>
        <View style={styles.clinicInfo}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src="/assets/logos/lee_eye_symbol.png" style={styles.clinicLogo} />
          <View style={styles.clinicText}>
            <Text style={{ fontWeight: 'bold' }}>이안과의원</Text>
            <Text>부산광역시 연제구 반송로 30, 석산빌딩 5~8층</Text>
            <Text>Tel. 051-866-7592~4</Text>
          </View>
        </View>
        <View style={styles.issueDate}>
          <Text>발행일: {data.examDate}</Text>
        </View>
      </View>
    </Page>
  </Document>
);

// 고혈압망막병증 PDF
interface HypertensionReportData {
  name: string;
  examDate: string;
  birthDate: string;
  doctorName?: string;
  summary: {
    stage: string;
    bloodPressureTarget: string;
    followUp: string;
  };
  fundus: {
    od: { stage: string; additional: string };
    os: { stage: string; additional: string };
  };
  vision: {
    od: { naked: string; corrected: string };
    os: { naked: string; corrected: string };
  };
  iop: {
    od: string;
    os: string;
  };
}

export const HypertensionReportPDF = ({ data }: { data: HypertensionReportData }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.title}>고혈압망막병증 검진 결과 안내</Text>
        <Text style={styles.subtitle}>검사일: {data.examDate}</Text>
      </View>

      {/* 요약 */}
      <View style={styles.summaryBox}>
        <Text style={styles.summaryTitle}>요약</Text>
        <View style={styles.bulletPoint}>
          <Text>•</Text>
          <Text style={styles.bulletText}>현재 단계: {data.fundus.od.stage} / {data.fundus.os.stage}</Text>
        </View>
        <View style={styles.bulletPoint}>
          <Text>•</Text>
          <Text style={styles.bulletText}>혈압을 {data.summary.bloodPressureTarget} mmHg 미만으로 유지하시면 진행을 늦출 수 있습니다.</Text>
        </View>
        <View style={styles.bulletPoint}>
          <Text>•</Text>
          <Text style={styles.bulletText}>{data.summary.followUp} 후 안저 검사로 변화 여부를 다시 확인하세요.</Text>
        </View>
      </View>

      {/* 환자 정보 */}
      <View style={styles.patientInfo}>
        <View style={styles.patientItem}>
          <Text>환자: {data.name}</Text>
        </View>
        <View style={styles.patientItem}>
          <Text>생년월일: {data.birthDate}</Text>
        </View>
        <View style={styles.patientItem}>
          <Text>검사일: {data.examDate}</Text>
        </View>
        <View style={styles.patientItem}>
          <Text>담당의: {data.doctorName || '미입력'}</Text>
        </View>
      </View>

      {/* 안저 검사 */}
      <Text style={styles.sectionTitle}>1. 안저 검사</Text>
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.tableCell, { width: '30%' }]}>부위</Text>
          <Text style={[styles.tableCell, { width: '70%' }]}>단계</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '30%' }]}>우안</Text>
          <Text style={[styles.tableCell, { width: '70%' }]}>{data.fundus.od.stage}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '30%' }]}>좌안</Text>
          <Text style={[styles.tableCell, { width: '70%' }]}>{data.fundus.os.stage}</Text>
        </View>
      </View>

      {/* 시력 & 안압 */}
      <Text style={styles.sectionTitle}>2. 시력 & 안압</Text>
      
      {/* 시력 테이블 */}
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.tableCell, { width: '20%' }]}>시력</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>나안</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>교정</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '20%' }]}>우안</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.od.naked}</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.od.corrected}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '20%' }]}>좌안</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.os.naked}</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.os.corrected}</Text>
        </View>
      </View>

      {/* 안압 테이블 */}
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.tableCell, { width: '50%' }]}>안압 (mmHg)</Text>
          <Text style={[styles.tableCell, { width: '50%' }]}>결과</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '50%' }]}>우안</Text>
          <Text style={[styles.tableCell, { width: '50%' }]}>{data.iop.od}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '50%' }]}>좌안</Text>
          <Text style={[styles.tableCell, { width: '50%' }]}>{data.iop.os}</Text>
        </View>
      </View>

      {/* 권고 사항 */}
      <Text style={styles.sectionTitle}>3. 권고 사항</Text>
      <View style={styles.bulletPoint}>
        <Text>1.</Text>
        <Text style={styles.bulletText}>혈압을 꾸준히 관리해 {data.summary.bloodPressureTarget} mmHg 미만을 유지하세요.</Text>
      </View>
      <View style={styles.bulletPoint}>
        <Text>2.</Text>
        <Text style={styles.bulletText}>{data.summary.followUp} 후 안저 검사를 예약해 변화 여부를 확인하세요.</Text>
      </View>
      <View style={styles.bulletPoint}>
        <Text>3.</Text>
        <Text style={styles.bulletText}>시력 변화·점이나 번쩍임이 느껴지면 바로 내원하세요.</Text>
      </View>

      {/* 푸터 */}
      <View style={styles.footer}>
        <View style={styles.clinicInfo}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src="/assets/logos/lee_eye_symbol.png" style={styles.clinicLogo} />
          <View style={styles.clinicText}>
            <Text style={{ fontWeight: 'bold' }}>이안과의원</Text>
            <Text>부산광역시 연제구 반송로 30, 석산빌딩 5~8층</Text>
            <Text>Tel. 051-866-7592~4</Text>
          </View>
        </View>
        <View style={styles.issueDate}>
          <Text>발행일: {data.examDate}</Text>
        </View>
      </View>
    </Page>
  </Document>
);

// 종합검사 PDF
interface ComprehensiveReportData {
  name: string;
  examDate: string;
  birthDate: string;
  doctorName?: string;
  summary: {
    riskLevel: string;
    mainFindings: string;
    followUp: string;
    comprehensiveFinding: string;
  };
  vision: {
    od: { naked: string; corrected: string };
    os: { naked: string; corrected: string };
  };
  iop: {
    od: string;
    os: string;
  };
  basicExam: {
    refraction: string;
    externalEye: string;
    lens: string;
    fundus: string;
  };
  detailedExam: {
    topography: string;
    oct: string;
    visualField: string;
    sono: string;
  };
}

export const ComprehensiveReportPDF = ({ data }: { data: ComprehensiveReportData }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.title}>눈종합검사 결과 안내서</Text>
        <Text style={styles.subtitle}>검사일: {data.examDate}</Text>
      </View>

      {/* 요약 */}
      <View style={styles.summaryBox}>
        <Text style={styles.summaryTitle}>요약</Text>
        <View style={styles.bulletPoint}>
          <Text>•</Text>
          <Text style={styles.bulletText}>{data.summary.riskLevel} — 전반적 상태 양호</Text>
        </View>
        <View style={styles.bulletPoint}>
          <Text>•</Text>
          <Text style={styles.bulletText}>주요 이상: {data.summary.mainFindings}</Text>
        </View>
        <View style={styles.bulletPoint}>
          <Text>•</Text>
          <Text style={styles.bulletText}>{data.summary.followUp} 후 간단한 시력·안압·안저 검사 권장</Text>
        </View>
      </View>

      {/* 환자 정보 */}
      <View style={styles.patientInfo}>
        <View style={styles.patientItem}>
          <Text>환자: {data.name}</Text>
        </View>
        <View style={styles.patientItem}>
          <Text>생년월일: {data.birthDate}</Text>
        </View>
        <View style={styles.patientItem}>
          <Text>검사일: {data.examDate}</Text>
        </View>
        <View style={styles.patientItem}>
          <Text>담당의: {data.doctorName || '미입력'}</Text>
        </View>
      </View>

      {/* 시력 & 안압 */}
      <Text style={styles.sectionTitle}>1. 시력 & 안압</Text>
      
      {/* 시력 테이블 */}
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.tableCell, { width: '20%' }]}>시력</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>나안</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>교정</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '20%' }]}>우안</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.od.naked}</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.od.corrected}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '20%' }]}>좌안</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.os.naked}</Text>
          <Text style={[styles.tableCell, { width: '40%' }]}>{data.vision.os.corrected}</Text>
        </View>
      </View>

      {/* 안압 테이블 */}
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.tableCell, { width: '50%' }]}>안압 (mmHg)</Text>
          <Text style={[styles.tableCell, { width: '50%' }]}>결과</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '50%' }]}>우안</Text>
          <Text style={[styles.tableCell, { width: '50%' }]}>{data.iop.od}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCell, { width: '50%' }]}>좌안</Text>
          <Text style={[styles.tableCell, { width: '50%' }]}>{data.iop.os}</Text>
        </View>
      </View>

      {/* 기본 검사 */}
      <Text style={styles.sectionTitle}>2. 기본 검사</Text>
      <View style={styles.table}>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCellLeft, { width: '30%', backgroundColor: '#f1f3f4' }]}>굴절</Text>
          <Text style={[styles.tableCellLeft, { width: '70%' }]}>{data.basicExam.refraction}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCellLeft, { width: '30%' }]}>외안부</Text>
          <Text style={[styles.tableCellLeft, { width: '70%' }]}>{data.basicExam.externalEye}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCellLeft, { width: '30%', backgroundColor: '#f1f3f4' }]}>수정체</Text>
          <Text style={[styles.tableCellLeft, { width: '70%' }]}>{data.basicExam.lens}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.tableCellLeft, { width: '30%' }]}>안저</Text>
          <Text style={[styles.tableCellLeft, { width: '70%' }]}>{data.basicExam.fundus}</Text>
        </View>
      </View>

      {/* 권고 사항 */}
      <Text style={styles.sectionTitle}>3. 권고 사항</Text>
      <View style={styles.bulletPoint}>
        <Text>1.</Text>
        <Text style={styles.bulletText}>인공눈물 하루 4회 — 건성안 증상 지속 시 유지</Text>
      </View>
      <View style={styles.bulletPoint}>
        <Text>2.</Text>
        <Text style={styles.bulletText}>{data.summary.followUp} 후 간단한 시력·안압·안저 검사 권장</Text>
      </View>

      {/* 푸터 */}
      <View style={styles.footer}>
        <View style={styles.clinicInfo}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src="/assets/logos/lee_eye_symbol.png" style={styles.clinicLogo} />
          <View style={styles.clinicText}>
            <Text style={{ fontWeight: 'bold' }}>이안과의원</Text>
            <Text>부산광역시 연제구 반송로 30, 석산빌딩 5~8층</Text>
            <Text>Tel. 051-866-7592~4</Text>
          </View>
        </View>
        <View style={styles.issueDate}>
          <Text>발행일: {data.examDate}</Text>
        </View>
      </View>
    </Page>
  </Document>
); 