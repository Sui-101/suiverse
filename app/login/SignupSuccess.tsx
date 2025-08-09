import { motion } from 'framer-motion';
import { Mail, CheckCircle } from 'lucide-react';

interface SignupSuccessProps {
  email: string;
  onResendEmail: () => void;
  isResending: boolean;
}

export default function SignupSuccess({ email, onResendEmail, isResending }: SignupSuccessProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="text-center py-8 px-6"
    >
      <div className="mb-6">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500/20 rounded-full mb-4">
          <Mail className="w-10 h-10 text-green-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">
          Check Your Email!
        </h2>
        <p className="text-gray-300">
          We&apos;ve sent a verification link to:
        </p>
        <p className="text-blue-400 font-medium mt-1">{email}</p>
      </div>

      <div className="bg-gray-700/50 rounded-lg p-4 mb-6">
        <h3 className="text-sm font-medium text-gray-200 mb-2">Next Steps:</h3>
        <ol className="text-left text-sm text-gray-300 space-y-1">
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
            <span>Check your email inbox</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
            <span>Click the verification link in the email</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
            <span>You&apos;ll be redirected to login</span>
          </li>
        </ol>
      </div>

      <div className="space-y-3">
        <p className="text-sm text-gray-400">
          Didn&apos;t receive the email? Check your spam folder or
        </p>
        <button
          onClick={onResendEmail}
          disabled={isResending}
          className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isResending ? 'Sending...' : 'Resend Verification Email'}
        </button>
      </div>

      <div className="mt-6 pt-6 border-t border-gray-700">
        <p className="text-xs text-gray-500">
          The verification link will expire in 24 hours
        </p>
      </div>
    </motion.div>
  );
}