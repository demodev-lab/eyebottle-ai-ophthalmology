# Medical Data Validation Assistant

Validate medical data and calculations for $ARGUMENTS following medical standards and Korean healthcare requirements.

## Task

I'll help you with medical data validation by:

1. Validating patient data input forms
2. Verifying medical calculation accuracy
3. Checking Korean medical terminology consistency
4. Ensuring HIPAA/privacy compliance
5. Validating medical reference ranges
6. Checking ophthalmology-specific data formats

## Process

I'll follow these steps:

1. Analyze medical data structure and requirements
2. Validate input ranges against medical standards  
3. Check calculation formulas for accuracy
4. Verify Korean medical terms and formatting
5. Ensure patient privacy and security compliance
6. Test edge cases and error scenarios

## Medical Validation Areas

### Ophthalmology Specific
- Spherical Equivalent (SE) calculations: `sphere + (cylinder / 2)`
- Axial Length (AL) measurements: 20-35mm range
- Intraocular Pressure (IOP): 8-21 mmHg normal range
- Visual Acuity formats: decimal, fraction, LogMAR
- Refraction values: sphere (-25 to +25), cylinder (-10 to 0)

### Korean Medical Standards
- Patient ID format validation
- Korean medical terminology consistency
- Date format: YYYY-MM-DD (ISO 8601)
- Medical record number formats
- Insurance claim formats

### Privacy & Security
- No patient data in console logs
- Sanitized error messages
- HIPAA-compliant data handling
- Encrypted sensitive data storage
- Audit trail compliance

## Validation Rules

### Input Validation
- Required field checking
- Range validation for medical values  
- Format validation (dates, IDs, measurements)
- Cross-field validation (related measurements)

### Calculation Validation
- Formula accuracy verification
- Rounding precision for medical calculations
- Unit conversion accuracy
- Reference range compliance

### Korean Localization
- Medical term standardization
- Number format localization
- Date/time format consistency
- Currency formatting for medical costs

## Error Handling

I'll implement robust error handling:

- Medical value out of range warnings
- Invalid format notifications
- Missing required data alerts
- Calculation error detection
- Privacy violation prevention

I'll adapt to your project's specific medical requirements and ensure all validations meet Korean healthcare standards while maintaining patient privacy.