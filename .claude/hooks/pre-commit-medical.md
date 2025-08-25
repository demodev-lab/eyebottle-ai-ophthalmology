# Pre-Commit Medical Security Hook

Automated security and quality checks before each commit to prevent medical data leaks and ensure code quality.

## Hook Configuration

This hook runs automatically before each commit and performs:

1. **Medical Data Protection**
   - Scan for hardcoded patient information
   - Check for medical data in console.log statements
   - Verify no PHI (Personal Health Information) in code
   - Detect potentially sensitive medical constants

2. **Security Validation**
   - Check for exposed API keys or secrets
   - Validate environment variable usage
   - Scan for SQL injection vulnerabilities
   - Verify proper data sanitization

3. **Code Quality**
   - Run TypeScript type checking
   - Execute ESLint with medical-specific rules
   - Format code with Prettier
   - Validate test coverage thresholds

4. **Medical Standards**
   - Check Korean medical terminology consistency
   - Validate medical calculation formulas
   - Verify medical reference ranges
   - Ensure proper medical unit formatting

## Implementation

### Git Hook Setup
```bash
# Install the pre-commit hook
echo '#!/bin/bash
.claude/hooks/medical-security-check.sh' > .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

### Security Patterns to Detect

#### Medical Data Leaks
- Patient names, IDs, or medical record numbers
- Date of birth or personal identifiers
- Medical diagnoses or treatment information
- Insurance or payment information

#### Logging Violations
```javascript
// ❌ BLOCKED - Patient data in logs
console.log("Patient ID:", patientId);
console.log("Diagnosis:", diagnosis);

// ✅ ALLOWED - Sanitized logging
console.log("Processing patient record");
console.log("Medical calculation completed");
```

#### Hardcoded Secrets
- API keys, database passwords
- Encryption keys or tokens
- Service account credentials
- Third-party service secrets

### Medical Calculation Validation

#### Formula Verification
```javascript
// ✅ Verified formulas
const sphericalEquivalent = sphere + (cylinder / 2);
const iop = measurement >= 8 && measurement <= 21;

// ❌ Potential formula errors flagged
const wrongSE = sphere * cylinder; // Wrong formula
```

#### Range Validation
```javascript
// ✅ Valid medical ranges
const AXIAL_LENGTH_RANGE = { min: 20.0, max: 35.0 };
const IOP_NORMAL_RANGE = { min: 8, max: 21 };

// ❌ Invalid ranges flagged
const invalidRange = { min: 0, max: 100 }; // Too broad
```

## Bypass Options

### Emergency Bypass
For urgent fixes when hook blocks valid changes:
```bash
git commit --no-verify -m "Emergency fix: bypass medical checks"
```

### Selective Bypass
```bash
# Skip only specific checks
SKIP_MEDICAL_CHECK=true git commit -m "Skip medical validation"
SKIP_SECURITY_CHECK=true git commit -m "Skip security validation"
```

## Error Messages

### Medical Data Detected
```
❌ COMMIT BLOCKED: Potential medical data detected
File: src/components/patient-form.tsx
Line 42: console.log("Patient name:", name);

Solution: Remove patient data from logs or use sanitized logging
```

### Security Issue
```
❌ COMMIT BLOCKED: Potential API key detected  
File: src/lib/api-client.ts
Line 15: const apiKey = "sk-1234567890abcdef";

Solution: Move API key to environment variables
```

### Code Quality Issue
```
❌ COMMIT BLOCKED: TypeScript errors detected
File: src/types/medical.ts
Line 23: Property 'sphericalEquivalent' is missing

Solution: Fix TypeScript errors before committing
```

## Configuration

### Sensitivity Levels
- **STRICT**: Block any potential medical reference
- **BALANCED**: Allow medical terms in comments/docs (default)
- **PERMISSIVE**: Only block obvious patient data

### Custom Rules
Add project-specific patterns in `.claude/hooks/medical-patterns.json`:
```json
{
  "blockedPatterns": [
    "환자.*이름",
    "주민.*번호", 
    "의료.*보험"
  ],
  "allowedPatterns": [
    "의료.*용어",
    "검사.*항목"
  ]
}
```

This hook ensures that all commits maintain the highest standards for medical software development while protecting patient privacy and data security.