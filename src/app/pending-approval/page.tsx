import { currentUser } from '@clerk/nextjs/server';
import { UserButton } from '@clerk/nextjs';

export default async function PendingApprovalPage() {
  const user = await currentUser();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="mb-6">
          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-10 h-10 text-amber-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            승인 대기 중
          </h1>
          
          <p className="text-gray-600 mb-6">
            안녕하세요, {user?.firstName || '사용자'}님!
            <br />
            계정이 생성되었으며, 관리자의 승인을 기다리고 있습니다.
          </p>
          
          <div className="bg-amber-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-amber-800">
              <strong>참고:</strong> 승인 절차는 보통 1-2 영업일이 소요됩니다.
              승인이 완료되면 이메일로 알려드리겠습니다.
            </p>
          </div>
          
          <div className="space-y-4">
            <div className="text-left bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">등록 정보</h3>
              <div className="space-y-1 text-sm">
                <p className="text-gray-600">
                  <span className="font-medium">이름:</span> {user?.fullName || user?.firstName || '미입력'}
                </p>
                <p className="text-gray-600">
                  <span className="font-medium">이메일:</span> {user?.emailAddresses[0]?.emailAddress || '미입력'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-center pt-4">
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}