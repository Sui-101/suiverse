
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Sui Certificates | SuiVerse",
};

export default function CertificatesPage() {
  return (
    <main className="relative z-10 flex flex-col items-center w-full min-h-screen pt-24">
      <section className="w-full max-w-4xl p-8 mt-6 rounded-3xl border border-white/20 bg-white/90 dark:bg-slate-900/60 backdrop-blur-md shadow-2xl text-gray-900 dark:text-gray-100">
        <h1 className="mb-6 text-4xl font-extrabold">Sui Certification Program</h1>
        <article className="space-y-8 text-gray-800">
          <section>
            <h2 className="mb-2 text-2xl font-bold">1. Why a Sui Certification Program?</h2>
            <p>
              Sui is not just another high performance blockchain; it introduces an object-oriented data model, a Move-based execution environment, and a consensus pipeline optimized for parallelism. Companies adopting Sui—whether for payments, gaming, or asset tokenization—need provably competent builders and operators. The Sui Certification Program (SCP) validates that expertise in a structured, vendor-neutral way, creating a shared skills vocabulary for hiring managers, integrators, and auditors.
            </p>
          </section>
          <section>
            <h2 className="mb-2 text-2xl font-bold">2. Four Certification Levels</h2>
            <div className="overflow-auto">
              <table className="min-w-full text-sm border border-sky-200">
                <thead>
                  <tr className="bg-sky-100 text-left">
                    <th className="p-2 font-semibold">Level</th>
                    <th className="p-2 font-semibold">Badge</th>
                    <th className="p-2 font-semibold">Target Professional</th>
                    <th className="p-2 font-semibold">Exam Complexity</th>
                    <th className="p-2 font-semibold">Proof-of-Competence</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Fundamentals</td>
                    <td className="p-2">SCF</td>
                    <td className="p-2">Anyone new to Sui</td>
                    <td className="p-2">Basic MCQ</td>
                    <td className="p-2">Core concepts &amp; terminology</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Associate</td>
                    <td className="p-2">SC-A</td>
                    <td className="p-2">Hands-on developers &amp; operators</td>
                    <td className="p-2">MCQ + 1 lab</td>
                    <td className="p-2">Day-to-day implementation skills</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Professional</td>
                    <td className="p-2">SC-P</td>
                    <td className="p-2">Senior engineers &amp; architects</td>
                    <td className="p-2">MCQ + 2 deep-dive labs / case study</td>
                    <td className="p-2">End-to-end solution design &amp; optimization</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Specialty</td>
                    <td className="p-2">SC-S</td>
                    <td className="p-2">Domain specialists</td>
                    <td className="p-2">MCQ + expert lab</td>
                    <td className="p-2">Niche, mission-critical mastery</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-gray-700">
              Exam time ranges from 60 min (SCF) to 120 min (SC-P/SC-S). Passing scores sit at 70 – 80% depending on level.
            </p>
          </section>
          <section>
            <h2 className="mb-2 text-2xl font-bold">3. Seven Role-Focused Tracks</h2>
            <div className="overflow-auto">
              <table className="min-w-full text-sm border border-sky-200">
                <thead>
                  <tr className="bg-sky-100 text-left">
                    <th className="p-2 font-semibold">Track</th>
                    <th className="p-2 font-semibold">Representative Certificates (badge)</th>
                    <th className="p-2 font-semibold">Typical Candidates</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Fundamentals</td>
                    <td className="p-2">Sui Certified Fundamentals (SCF)</td>
                    <td className="p-2">Students, PMs, QA</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Developer</td>
                    <td className="p-2">Smart Contract Dev – Associate (SCSD-A), dApp Dev – Associate (SCD-A), Smart Contract Dev – Pro (SCSD-P), dApp Architect – Pro (SCD-P)</td>
                    <td className="p-2">Move engineers, full-stack teams</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Operations</td>
                    <td className="p-2">Validator Admin – Associate (SCVA-A), Node Ops Eng – Associate (SCNO-A), Network Reliability Eng – Pro (SCNRE-P), DevOps Eng – Pro (SCDO-P)</td>
                    <td className="p-2">SREs, DevOps, infra consultants</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Architecture &amp; Design</td>
                    <td className="p-2">Solutions Architect – Pro (SCSA-P)</td>
                    <td className="p-2">CTOs, system architects</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Security &amp; Audit</td>
                    <td className="p-2">Security Specialist (SCSS-S), Network Security Eng (SCNSE-S)</td>
                    <td className="p-2">Auditors, red-team engineers</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Performance &amp; Scalability</td>
                    <td className="p-2">Performance Opt. Spec. (SCPS-S), Scaling Architect (SCSA-S)</td>
                    <td className="p-2">Performance engineers, capacity planners</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-medium">Data &amp; Analytics</td>
                    <td className="p-2">Blockchain Data Analyst (SCBDA-S), Tokenomics Spec. (SCTS-S)</td>
                    <td className="p-2">Data scientists, econ researchers</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-gray-700">
              Each certificate has a detailed exam blueprint that breaks down domain weights, required labs, and reference documentation.
            </p>
          </section>
          <section>
            <h2 className="mb-2 text-2xl font-bold">4. Exam Delivery &amp; Format</h2>
            <ul className="list-disc ml-5 space-y-1">
              <li>Proctored, remote-first testing using a secure browser and camera verification.</li>
              <li>Lab environments spin up isolated Sui fullnodes, Move package workspaces, or Kubernetes validator clusters—no local installation required.</li>
              <li>Question styles: multiple-choice, multiple-response, scenario drag-and-drop, and graded labs with automated test suites.</li>
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-2xl font-bold">5. Suggested Learning Path</h2>
            <ol className="list-decimal ml-5 space-y-1">
              <li>Start with SCF to confirm terminology and mental models.</li>
              <li>Choose a core track—Developer or Operations—and earn the relevant Associate badge.</li>
              <li>Advance to the Professional level once you have 6–12 months of real Sui mainnet experience.</li>
              <li>Specialize in security, performance, or data if your role demands deep focus.</li>
            </ol>
          </section>
          <section>
            <h2 className="mb-2 text-2xl font-bold">6. Recertification &amp; Versioning</h2>
            <ul className="list-disc ml-5 space-y-1">
              <li>All badges are versioned (e.g., SCSD-A v1.1) and valid for two years.</li>
              <li>Recertification can be done by passing the latest exam or completing an approved continuing-education bundle.</li>
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-2xl font-bold">7. Benefits to Holders and Employers</h2>
            <ul className="list-disc ml-5 space-y-1">
              <li>For professionals: public badge verifiable on-chain via a credential NFT, discounted DevNet priority access, and listing in the Sui Experts Directory.</li>
              <li>For employers: faster hiring, lower audit overhead, and eligibility for Sui Foundation partner programs that require certified staff.</li>
            </ul>
          </section>
        </article>

        <h2 className="mt-10 mb-4 text-2xl font-bold">Certificates</h2>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border border-sky-200">
            <thead>
              <tr className="bg-sky-100 text-left">
                <th className="p-2 font-semibold">Code</th>
                <th className="p-2 font-semibold">Certificate</th>
                <th className="p-2 font-semibold">Level</th>
                <th className="p-2 font-semibold">&nbsp;</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t">
                <td className="p-2 font-medium">SCF</td>
                <td className="p-2">Sui Certified Fundamentals</td>
                <td className="p-2">Fundamentals</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCF">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCSD-A</td>
                <td className="p-2">Smart Contract Developer – Associate</td>
                <td className="p-2">Associate</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCSD-A">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCD-A</td>
                <td className="p-2">dApp Developer – Associate</td>
                <td className="p-2">Associate</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCD-A">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCVA-A</td>
                <td className="p-2">Validator Administrator – Associate</td>
                <td className="p-2">Associate</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCVA-A">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCNO-A</td>
                <td className="p-2">Node Operations Engineer – Associate</td>
                <td className="p-2">Associate</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCNO-A">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCSD-P</td>
                <td className="p-2">Smart Contract Developer – Professional</td>
                <td className="p-2">Professional</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCSD-P">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCD-P</td>
                <td className="p-2">dApp Architect – Professional</td>
                <td className="p-2">Professional</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCD-P">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCNRE-P</td>
                <td className="p-2">Network Reliability Engineer – Professional</td>
                <td className="p-2">Professional</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCNRE-P">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCDO-P</td>
                <td className="p-2">DevOps Engineer – Professional</td>
                <td className="p-2">Professional</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCDO-P">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SPSA-P</td>
                <td className="p-2">Protocol &amp; Systems Architect – Professional</td>
                <td className="p-2">Professional</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SPSA-P">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCSS-S</td>
                <td className="p-2">Security Specialist</td>
                <td className="p-2">Specialty</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCSS-S">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCNSE-S</td>
                <td className="p-2">Network Security Engineer</td>
                <td className="p-2">Specialty</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCNSE-S">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCPS-S</td>
                <td className="p-2">Performance Optimization Specialist</td>
                <td className="p-2">Specialty</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCPS-S">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCSA-S</td>
                <td className="p-2">Scaling Architect</td>
                <td className="p-2">Specialty</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCSA-S">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCBDA-S</td>
                <td className="p-2">Blockchain Data Analyst</td>
                <td className="p-2">Specialty</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCBDA-S">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium">SCTS-S</td>
                <td className="p-2">Tokenomics Specialist</td>
                <td className="p-2">Specialty</td>
                <td className="p-2">
                  <Link href="/certificates/quiz?cert=SCTS-S">
                    <Button size="sm">Start Exam</Button>
                  </Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

