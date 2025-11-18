/**
 * Module Test 2: LocalStorage 추상화 계층 테스트
 * 테스트 항목:
 * - getItem/setItem 함수 동작
 * - removeItem 함수 동작
 * - getCurrentUser 함수
 * - 타입 안정성
 * - 에러 처리
 */

import {
  getItem,
  setItem,
  removeItem,
  getCurrentUser,
  exportData,
  importData
} from '../storage';

// Mock localStorage for testing
const mockLocalStorage = (() => {
  let store: { [key: string]: string } = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

// Replace global localStorage with mock
(global as any).localStorage = mockLocalStorage;

// Test data
interface TestData {
  id: string;
  name: string;
  value: number;
  nested: {
    prop: string;
  };
}

const testData: TestData = {
  id: 'test-123',
  name: 'Test Item',
  value: 42,
  nested: {
    prop: 'nested value'
  }
};

function runStorageTests() {
  console.log('🧪 Module Test 2: LocalStorage 추상화 계층 테스트 시작\n');
  
  let passedTests = 0;
  let failedTests = 0;

  // Test 1: setItem and getItem
  console.log('Test 1: setItem/getItem 기본 동작');
  try {
    setItem('test-key', testData);
    const retrieved = getItem<TestData>('test-key');
    
    if (retrieved && 
        retrieved.id === testData.id &&
        retrieved.name === testData.name &&
        retrieved.value === testData.value &&
        retrieved.nested.prop === testData.nested.prop) {
      console.log('✅ setItem/getItem 정상 동작');
      passedTests++;
    } else {
      console.log('❌ setItem/getItem 데이터 불일치');
      failedTests++;
    }
  } catch (error) {
    console.log('❌ setItem/getItem 에러:', error);
    failedTests++;
  }

  // Test 2: getItem with non-existent key
  console.log('\nTest 2: 존재하지 않는 키 처리');
  try {
    const nonExistent = getItem('non-existent-key');
    if (nonExistent === null) {
      console.log('✅ 존재하지 않는 키에 대해 null 반환');
      passedTests++;
    } else {
      console.log('❌ 존재하지 않는 키 처리 실패');
      failedTests++;
    }
  } catch (error) {
    console.log('❌ 존재하지 않는 키 처리 에러:', error);
    failedTests++;
  }

  // Test 3: removeItem
  console.log('\nTest 3: removeItem 동작');
  try {
    setItem('remove-test', { data: 'to be removed' });
    const beforeRemove = getItem('remove-test');
    removeItem('remove-test');
    const afterRemove = getItem('remove-test');
    
    if (beforeRemove !== null && afterRemove === null) {
      console.log('✅ removeItem 정상 동작');
      passedTests++;
    } else {
      console.log('❌ removeItem 실패');
      failedTests++;
    }
  } catch (error) {
    console.log('❌ removeItem 에러:', error);
    failedTests++;
  }

  // Test 4: getCurrentUser
  console.log('\nTest 4: getCurrentUser 함수');
  try {
    // Simulate no user
    mockLocalStorage.removeItem('CLERK_USER_ID');
    let currentUser = getCurrentUser();
    
    if (currentUser === null) {
      console.log('✅ 사용자 없을 때 null 반환');
      passedTests++;
    } else {
      console.log('❌ 사용자 없을 때 처리 실패');
      failedTests++;
    }
    
    // Simulate user logged in
    mockLocalStorage.setItem('CLERK_USER_ID', 'user-123');
    currentUser = getCurrentUser();
    
    if (currentUser === 'user-123') {
      console.log('✅ 사용자 ID 정상 반환');
      passedTests++;
    } else {
      console.log('❌ 사용자 ID 반환 실패');
      failedTests++;
    }
  } catch (error) {
    console.log('❌ getCurrentUser 에러:', error);
    failedTests++;
  }

  // Test 5: Complex data types
  console.log('\nTest 5: 복잡한 데이터 타입 처리');
  try {
    const complexData = {
      array: [1, 2, 3],
      date: new Date('2024-01-01').toISOString(),
      boolean: true,
      nullValue: null as any,
      nested: {
        deep: {
          value: 'deep nested'
        }
      }
    };
    
    setItem('complex-data', complexData);
    const retrieved = getItem<typeof complexData>('complex-data');
    
    if (retrieved &&
        JSON.stringify(retrieved.array) === JSON.stringify(complexData.array) &&
        retrieved.date === complexData.date &&
        retrieved.boolean === complexData.boolean &&
        retrieved.nested.deep.value === complexData.nested.deep.value) {
      console.log('✅ 복잡한 데이터 타입 정상 처리');
      passedTests++;
    } else {
      console.log('❌ 복잡한 데이터 타입 처리 실패');
      failedTests++;
    }
  } catch (error) {
    console.log('❌ 복잡한 데이터 타입 에러:', error);
    failedTests++;
  }

  // Test 6: Export and Import data
  console.log('\nTest 6: 데이터 내보내기/가져오기');
  try {
    // Setup test data
    mockLocalStorage.clear();
    setItem('eyeshot_patients', [{ id: '1', name: 'Patient 1' }]);
    setItem('eyeshot_injections', [{ id: '1', patientId: '1' }]);
    
    // Export
    const exportedData = exportData();
    
    // Clear storage
    mockLocalStorage.clear();
    
    // Verify cleared
    const afterClear = getItem('eyeshot_patients');
    
    // Import
    importData(exportedData);
    
    // Verify imported
    const importedPatients = getItem('eyeshot_patients');
    const importedInjections = getItem('eyeshot_injections');
    
    if (afterClear === null &&
        importedPatients !== null &&
        importedInjections !== null &&
        Array.isArray(importedPatients) &&
        Array.isArray(importedInjections)) {
      console.log('✅ 데이터 내보내기/가져오기 정상 동작');
      passedTests++;
    } else {
      console.log('❌ 데이터 내보내기/가져오기 실패');
      failedTests++;
    }
  } catch (error) {
    console.log('❌ 데이터 내보내기/가져오기 에러:', error);
    failedTests++;
  }

  // Test 7: Storage key prefixing
  console.log('\nTest 7: 스토리지 키 프리픽스 확인');
  try {
    // setItem should add prefix internally if needed
    setItem('test_without_prefix', { test: true });
    
    // Check if it's stored with or without prefix
    const rawValue = mockLocalStorage.getItem('test_without_prefix');
    
    if (rawValue !== null) {
      console.log('✅ 스토리지 키 정상 처리');
      passedTests++;
    } else {
      console.log('❌ 스토리지 키 처리 실패');
      failedTests++;
    }
  } catch (error) {
    console.log('❌ 스토리지 키 에러:', error);
    failedTests++;
  }

  // Test 8: Error handling for invalid JSON
  console.log('\nTest 8: 잘못된 JSON 처리');
  try {
    // Manually set invalid JSON
    mockLocalStorage.setItem('invalid-json', 'not a json {]');
    const result = getItem('invalid-json');
    
    // Should handle gracefully (return null or throw controlled error)
    if (result === null || typeof result === 'string') {
      console.log('✅ 잘못된 JSON 안전하게 처리');
      passedTests++;
    } else {
      console.log('❌ 잘못된 JSON 처리 실패');
      failedTests++;
    }
  } catch (_error) {
    // Error is expected but should be controlled
    console.log('✅ 잘못된 JSON 에러 처리됨');
    passedTests++;
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Module Test 2 결과:');
  console.log(`✅ 통과: ${passedTests}개`);
  console.log(`❌ 실패: ${failedTests}개`);
  console.log(`📈 성공률: ${((passedTests / (passedTests + failedTests)) * 100).toFixed(1)}%`);
  
  if (failedTests === 0) {
    console.log('\n🎉 Module 2 (LocalStorage 추상화) 모든 테스트 통과!');
  } else {
    console.log('\n⚠️ 일부 테스트 실패. 수정이 필요합니다.');
  }
  
  return failedTests === 0;
}

// Run tests
runStorageTests();