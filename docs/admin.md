https://clerk.com/docs/references/nextjs/clerk-middleware#protect-routes-based-on-authorization-status

```json
{
  "role": "admin"
}
```

Clerk를 사용한 관리자 로직 구현
Context7 MCP를 이용하여 공식문서를 확인하여 Private Metadata를 살펴보고 "role"이 "admin"인 계정만 어드민으로 인식하게끔 구현
