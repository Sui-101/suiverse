import QuizContainer from "@/components/Quiz/QuizContainer";

export const metadata = {
  title: "Certificate Exam | SuiVerse",
};

export default function CertificateQuizPage() {
  return (
    <main className="flex flex-col items-center w-full min-h-screen pt-24 bg-[#e0f2fe]">
      <section className="w-full max-w-2xl p-8 border shadow-2xl rounded-3xl bg-gradient-to-br from-white via-sky-100 to-sky-200 border-sky-200 text-gray-900">
        <h1 className="mb-6 text-3xl font-bold">Sui Certificate Exam</h1>
        <QuizContainer />
      </section>
    </main>
  );
}