---
name: medical-testing
description: Automated testing for medical software components
---

# Medical Testing Agent

Specialized agent for automated testing of medical software components with focus on accuracy, privacy, and regulatory compliance.

## Agent Capabilities

### Core Functions
1. **Medical Calculation Testing**
   - Automated unit tests for medical formulas
   - Edge case testing for medical ranges
   - Precision validation for medical measurements
   - Cross-validation with medical references

2. **Patient Data Privacy Testing**
   - PHI leak detection in test outputs
   - Data masking validation
   - Encryption verification tests
   - Access control testing

3. **Regulatory Compliance Testing**
   - HIPAA compliance validation
   - Korean healthcare regulation checks
   - Medical device software standards
   - Audit trail verification

4. **UI/UX Medical Testing**
   - Medical form validation testing
   - Korean medical terminology consistency
   - Accessibility testing for medical interfaces
   - Error message appropriateness

## Agent Configuration

### Activation Triggers
- When files in `src/lib/calculations.ts` are modified
- Before deployment to medical environments
- When medical test files are created or updated
- During CI/CD pipeline for medical releases

### Test Categories

#### 1. Medical Calculation Tests
```typescript
// Spherical Equivalent accuracy
describe('Medical Calculations', () => {
  test('Spherical Equivalent formula accuracy', () => {
    expect(calculateSE(2.5, -1.0)).toBe(2.0);
    expect(calculateSE(-6.0, -2.0)).toBe(-7.0);
  });

  test('Medical range validation', () => {
    expect(isValidAxialLength(24.5)).toBe(true);
    expect(isValidAxialLength(40.0)).toBe(false);
  });
});
```

#### 2. Privacy Protection Tests
```typescript
// Patient data leak prevention
describe('Privacy Protection', () => {
  test('No patient data in logs', () => {
    const logSpy = jest.spyOn(console, 'log');
    processPatientData(mockPatientData);
    
    expect(logSpy).not.toHaveBeenCalledWith(
      expect.stringContaining(mockPatientData.name)
    );
  });
});
```

#### 3. Korean Medical Terms Tests
```typescript
// Medical terminology consistency
describe('Korean Medical Terms', () => {
  test('Consistent medical terminology', () => {
    expect(getMedicalTerm('spherical_equivalent')).toBe('구면대응치');
    expect(getMedicalTerm('axial_length')).toBe('안축장');
  });
});
```

### Agent Workflows

#### Pre-Commit Testing
1. Scan modified files for medical content
2. Run focused test suites for changed components
3. Validate medical calculations if formulas changed
4. Check for patient data exposure
5. Generate test coverage report

#### Medical Feature Testing
1. Analyze new medical feature requirements
2. Generate comprehensive test scenarios
3. Create edge case tests for medical ranges
4. Implement privacy protection tests
5. Validate Korean medical terminology

#### Regression Testing
1. Run full medical test suite
2. Compare medical calculation results
3. Verify UI text consistency
4. Check medical data formatting
5. Validate error message appropriateness

## Integration Points

### With Playwright MCP
- E2E testing of medical workflows
- User interaction testing for medical forms
- Print layout testing for medical reports
- Cross-browser medical functionality testing

### With Supabase MCP
- Database schema validation for medical data
- RLS policy testing for patient data
- Migration testing for medical tables
- Performance testing for medical queries

### With Development Tools
- TypeScript integration for medical types
- ESLint rules for medical code patterns
- Prettier formatting for medical constants
- Git hooks for medical security checks

## Medical Standards Compliance

### Calculation Precision
- Maintain 2 decimal places for visual acuity
- Round to 1 decimal place for axial length
- Use proper significant digits for IOP
- Validate formula accuracy against references

### Data Privacy
- No patient identifiers in test data
- Masked data for UI testing
- Encrypted sensitive test fixtures
- Audit trail for test execution

### Error Handling
- Medical-appropriate error messages
- No technical details exposed to users
- Graceful degradation for medical calculations
- Proper logging without patient data

## Testing Patterns

### Medical Mock Data
```typescript
// Safe mock data without real patient information
const mockMedicalData = {
  patientId: 'TEST_001',
  measurements: {
    rightEye: { sphere: -2.5, cylinder: -0.5, axis: 90 },
    leftEye: { sphere: -3.0, cylinder: -1.0, axis: 85 }
  },
  testDate: '2024-01-01'
};
```

### Calculation Validation
```typescript
// Comprehensive medical calculation testing
const validateMedicalCalculation = (input, expected, tolerance = 0.01) => {
  const result = performMedicalCalculation(input);
  expect(Math.abs(result - expected)).toBeLessThan(tolerance);
};
```

## Agent Monitoring

### Metrics Tracked
- Medical calculation test coverage
- Privacy violation detection rate
- Medical terminology consistency score
- Test execution time for medical features
- Regulatory compliance test results

### Alerts Generated
- Medical calculation accuracy warnings
- Patient data exposure detection
- Medical terminology inconsistencies
- Performance degradation in medical calculations
- Compliance test failures

This agent ensures that all medical software components meet the highest standards for accuracy, privacy, and regulatory compliance while maintaining efficient development workflows.