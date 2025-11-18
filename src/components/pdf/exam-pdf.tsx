/**
 * 검진 결과 PDF 생성 컴포넌트
 * @react-pdf/renderer를 사용하여 당뇨/고혈압/종합 검진 결과를 PDF로 생성
 */

import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';
import type {
  DiabeticData,
  HypertensionData,
  ComprehensiveData,
} from '@/types/exam-results';

// PDF 스타일 정의
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    textAlign: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#3B82F6',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1F2937',
    backgroundColor: '#F3F4F6',
    padding: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
    paddingVertical: 3,
  },
  label: {
    width: '30%',
    fontWeight: 'bold',
    color: '#374151',
  },
  value: {
    width: '70%',
    color: '#1F2937',
  },
  table: {
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    padding: 8,
    fontWeight: 'bold',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    padding: 8,
  },
  tableCell: {
    flex: 1,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 9,
    color: '#9CA3AF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 10,
  },
  summaryBox: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    padding: 10,
    marginVertical: 10,
    borderRadius: 4,
  },
  summaryText: {
    fontSize: 11,
    lineHeight: 1.5,
  },
});

/**
 * 당뇨망막병증 검진 결과 PDF
 */
export const DiabeticReportPDF: React.FC<{ data: DiabeticData }> = ({
  data,
}) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.title}>당뇨망막병증 검진 결과</Text>
        <Text style={styles.subtitle}>
          검사일: {data.examDate || '미입력'}
        </Text>
      </View>

      {/* 환자 정보 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>환자 정보</Text>
        <View style={styles.row}>
          <Text style={styles.label}>성명:</Text>
          <Text style={styles.value}>{data.name || '미입력'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>생년월일:</Text>
          <Text style={styles.value}>{data.birthDate || '미입력'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>담당의:</Text>
          <Text style={styles.value}>{data.doctorName || '미입력'}</Text>
        </View>
      </View>

      {/* 시력 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>시력 검사</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableCell}>구분</Text>
            <Text style={styles.tableCell}>우안(OD)</Text>
            <Text style={styles.tableCell}>좌안(OS)</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>나안시력</Text>
            <Text style={styles.tableCell}>
              {data.vision.od.naked || '-'}
            </Text>
            <Text style={styles.tableCell}>
              {data.vision.os.naked || '-'}
            </Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>교정시력</Text>
            <Text style={styles.tableCell}>
              {data.vision.od.corrected || '-'}
            </Text>
            <Text style={styles.tableCell}>
              {data.vision.os.corrected || '-'}
            </Text>
          </View>
        </View>
      </View>

      {/* 안압 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>안압 검사</Text>
        <View style={styles.row}>
          <Text style={styles.label}>우안(OD):</Text>
          <Text style={styles.value}>{data.iop.od || '-'} mmHg</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>좌안(OS):</Text>
          <Text style={styles.value}>{data.iop.os || '-'} mmHg</Text>
        </View>
      </View>

      {/* 안저 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>안저 검사</Text>
        <View style={styles.row}>
          <Text style={styles.label}>우안(OD) 단계:</Text>
          <Text style={styles.value}>{data.fundus.od.stage || '-'}</Text>
        </View>
        {data.fundus.od.additional && (
          <View style={styles.row}>
            <Text style={styles.label}>추가 소견:</Text>
            <Text style={styles.value}>{data.fundus.od.additional}</Text>
          </View>
        )}
        <View style={styles.row}>
          <Text style={styles.label}>좌안(OS) 단계:</Text>
          <Text style={styles.value}>{data.fundus.os.stage || '-'}</Text>
        </View>
        {data.fundus.os.additional && (
          <View style={styles.row}>
            <Text style={styles.label}>추가 소견:</Text>
            <Text style={styles.value}>{data.fundus.os.additional}</Text>
          </View>
        )}
      </View>

      {/* 종합 소견 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>종합 소견</Text>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryText}>
            진단: {data.summary.stage || '미입력'}
          </Text>
          <Text style={styles.summaryText}>
            추후 계획: {data.summary.followUp || '미입력'}
          </Text>
        </View>
      </View>

      {/* 푸터 */}
      <View style={styles.footer}>
        <Text>이 문서는 Eyebottle AI Ophthalmology 시스템에서 생성되었습니다.</Text>
        <Text>문의사항이 있으시면 담당 의료진에게 연락해주세요.</Text>
      </View>
    </Page>
  </Document>
);

/**
 * 고혈압망막병증 검진 결과 PDF
 */
export const HypertensionReportPDF: React.FC<{ data: HypertensionData }> = ({
  data,
}) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.title}>고혈압망막병증 검진 결과</Text>
        <Text style={styles.subtitle}>
          검사일: {data.examDate || '미입력'}
        </Text>
      </View>

      {/* 환자 정보 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>환자 정보</Text>
        <View style={styles.row}>
          <Text style={styles.label}>성명:</Text>
          <Text style={styles.value}>{data.name || '미입력'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>생년월일:</Text>
          <Text style={styles.value}>{data.birthDate || '미입력'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>담당의:</Text>
          <Text style={styles.value}>{data.doctorName || '미입력'}</Text>
        </View>
      </View>

      {/* 시력 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>시력 검사</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableCell}>구분</Text>
            <Text style={styles.tableCell}>우안(OD)</Text>
            <Text style={styles.tableCell}>좌안(OS)</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>나안시력</Text>
            <Text style={styles.tableCell}>
              {data.vision.od.naked || '-'}
            </Text>
            <Text style={styles.tableCell}>
              {data.vision.os.naked || '-'}
            </Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>교정시력</Text>
            <Text style={styles.tableCell}>
              {data.vision.od.corrected || '-'}
            </Text>
            <Text style={styles.tableCell}>
              {data.vision.os.corrected || '-'}
            </Text>
          </View>
        </View>
      </View>

      {/* 안압 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>안압 검사</Text>
        <View style={styles.row}>
          <Text style={styles.label}>우안(OD):</Text>
          <Text style={styles.value}>{data.iop.od || '-'} mmHg</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>좌안(OS):</Text>
          <Text style={styles.value}>{data.iop.os || '-'} mmHg</Text>
        </View>
      </View>

      {/* 안저 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>안저 검사</Text>
        <View style={styles.row}>
          <Text style={styles.label}>우안(OD) 단계:</Text>
          <Text style={styles.value}>{data.fundus.od.stage || '-'}</Text>
        </View>
        {data.fundus.od.additional && (
          <View style={styles.row}>
            <Text style={styles.label}>추가 소견:</Text>
            <Text style={styles.value}>{data.fundus.od.additional}</Text>
          </View>
        )}
        <View style={styles.row}>
          <Text style={styles.label}>좌안(OS) 단계:</Text>
          <Text style={styles.value}>{data.fundus.os.stage || '-'}</Text>
        </View>
        {data.fundus.os.additional && (
          <View style={styles.row}>
            <Text style={styles.label}>추가 소견:</Text>
            <Text style={styles.value}>{data.fundus.os.additional}</Text>
          </View>
        )}
      </View>

      {/* 종합 소견 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>종합 소견</Text>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryText}>
            진단: {data.summary.stage || '미입력'}
          </Text>
          <Text style={styles.summaryText}>
            혈압 목표: {data.summary.bloodPressureTarget || '미입력'}
          </Text>
          <Text style={styles.summaryText}>
            추후 계획: {data.summary.followUp || '미입력'}
          </Text>
        </View>
      </View>

      {/* 푸터 */}
      <View style={styles.footer}>
        <Text>이 문서는 Eyebottle AI Ophthalmology 시스템에서 생성되었습니다.</Text>
        <Text>문의사항이 있으시면 담당 의료진에게 연락해주세요.</Text>
      </View>
    </Page>
  </Document>
);

/**
 * 눈종합검진 결과 PDF
 */
export const ComprehensiveReportPDF: React.FC<{ data: ComprehensiveData }> = ({
  data,
}) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.title}>눈종합검진 결과</Text>
        <Text style={styles.subtitle}>
          검사일: {data.examDate || '미입력'}
        </Text>
      </View>

      {/* 환자 정보 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>환자 정보</Text>
        <View style={styles.row}>
          <Text style={styles.label}>성명:</Text>
          <Text style={styles.value}>{data.name || '미입력'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>생년월일:</Text>
          <Text style={styles.value}>{data.birthDate || '미입력'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>담당의:</Text>
          <Text style={styles.value}>{data.doctorName || '미입력'}</Text>
        </View>
      </View>

      {/* 시력 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>시력 검사</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableCell}>구분</Text>
            <Text style={styles.tableCell}>우안(OD)</Text>
            <Text style={styles.tableCell}>좌안(OS)</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>나안시력</Text>
            <Text style={styles.tableCell}>
              {data.vision.od.naked || '-'}
            </Text>
            <Text style={styles.tableCell}>
              {data.vision.os.naked || '-'}
            </Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>교정시력</Text>
            <Text style={styles.tableCell}>
              {data.vision.od.corrected || '-'}
            </Text>
            <Text style={styles.tableCell}>
              {data.vision.os.corrected || '-'}
            </Text>
          </View>
        </View>
      </View>

      {/* 안압 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>안압 검사</Text>
        <View style={styles.row}>
          <Text style={styles.label}>우안(OD):</Text>
          <Text style={styles.value}>{data.iop.od || '-'} mmHg</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>좌안(OS):</Text>
          <Text style={styles.value}>{data.iop.os || '-'} mmHg</Text>
        </View>
      </View>

      {/* 기본 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>기본 검사</Text>
        <View style={styles.row}>
          <Text style={styles.label}>굴절 검사:</Text>
          <Text style={styles.value}>
            {data.basicExam.refraction || '미입력'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>외안부 검사:</Text>
          <Text style={styles.value}>
            {data.basicExam.externalEye || '미입력'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>수정체:</Text>
          <Text style={styles.value}>{data.basicExam.lens || '미입력'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>안저:</Text>
          <Text style={styles.value}>{data.basicExam.fundus || '미입력'}</Text>
        </View>
      </View>

      {/* 정밀 검사 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>정밀 검사</Text>
        <View style={styles.row}>
          <Text style={styles.label}>각막 지형도:</Text>
          <Text style={styles.value}>
            {data.detailedExam.topography || '미입력'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>OCT:</Text>
          <Text style={styles.value}>{data.detailedExam.oct || '미입력'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>시야 검사:</Text>
          <Text style={styles.value}>
            {data.detailedExam.visualField || '미입력'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>초음파:</Text>
          <Text style={styles.value}>
            {data.detailedExam.sono || '미입력'}
          </Text>
        </View>
      </View>

      {/* 종합 소견 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>종합 소견</Text>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryText}>
            위험도: {data.summary.riskLevel || '미입력'}
          </Text>
          <Text style={styles.summaryText}>
            주요 소견: {data.summary.mainFindings || '미입력'}
          </Text>
          <Text style={styles.summaryText}>
            추후 계획: {data.summary.followUp || '미입력'}
          </Text>
          <Text style={styles.summaryText}>
            종합 판정: {data.summary.comprehensiveFinding || '미입력'}
          </Text>
        </View>
      </View>

      {/* 푸터 */}
      <View style={styles.footer}>
        <Text>이 문서는 Eyebottle AI Ophthalmology 시스템에서 생성되었습니다.</Text>
        <Text>문의사항이 있으시면 담당 의료진에게 연락해주세요.</Text>
      </View>
    </Page>
  </Document>
);
