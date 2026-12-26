import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  FileSpreadsheet,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

type Role = 'TEACHER' | 'STUDENT' | 'PARENT';

const ROLE_META: Record<
  Role,
  { label: string; icon: typeof BookOpen; text: string; bg: string; border: string; soft: string }
> = {
  TEACHER: {
    label: 'Giáo viên',
    icon: BookOpen,
    text: 'text-teacher dark:text-indigo-300',
    bg: 'bg-teacher',
    border: 'border-teacher',
    soft: 'bg-teacher/8 dark:bg-teacher/20',
  },
  STUDENT: {
    label: 'Học sinh',
    icon: GraduationCap,
    text: 'text-student dark:text-emerald-300',
    bg: 'bg-student',
    border: 'border-student',
    soft: 'bg-student/8 dark:bg-student/20',
  },
  PARENT: {
    label: 'Phụ huynh',
    icon: HeartHandshake,
    text: 'text-parent dark:text-amber-300',
    bg: 'bg-parent',
    border: 'border-parent',
    soft: 'bg-parent/8 dark:bg-parent/20',
  },
};

const ROLE_ORDER: Role[] = ['TEACHER', 'STUDENT', 'PARENT'];

const SPOTLIGHT: Record<Role, { headline: string; points: string[] }> = {
  TEACHER: {
    headline: 'Soạn đề, chấm bài và báo cáo lớp trong một màn hình',
    points: [
      'Tải tệp Word hoặc PDF lên, AI tự tách câu hỏi theo môn và độ khó.',
      'Chấm bài tự luận viết tay qua ảnh chụp, có gợi ý điểm từ AI.',
      'Xem phổ điểm và câu hỏi hay bị sai ngay sau khi lớp nộp bài.',
    ],
  },
  STUDENT: {
    headline: 'Luyện tới khi thuộc, không phải luyện cho có',
    points: [
      'Làm lại đúng những câu đã sai, tới khi chọn đúng mới qua câu khác.',
      'Xem lời giải chi tiết ngay sau khi nộp, không phải đợi giáo viên.',
      'Theo dõi chuỗi ngày học liên tục và điểm kinh nghiệm của riêng mình.',
    ],
  },
  PARENT: {
    headline: 'Biết con học tới đâu mà không cần hỏi',
    points: [
      'Nhận thông báo ngay khi có điểm kiểm tra mới.',
      'Xem biểu đồ tiến bộ qua từng bài, không chỉ một con số cuối kỳ.',
      'Một tài khoản theo dõi được tất cả các con đang học trên hệ thống.',
    ],
  },
};

function RoleMockCard({
  role,
  size = 'md',
}: {
  role: Role;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims = size === 'lg' ? 'p-5' : size === 'md' ? 'p-4' : 'p-3';
  const titleSize = size === 'lg' ? 'text-sm' : 'text-xs';

  return (
    <div className={`rounded-2xl border border-slate-200/70 bg-white shadow-sm dark:border-slate-700/70 dark:bg-slate-900 ${dims}`}>
      <div className="flex items-center gap-1.5 mb-3">
        <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700" />
        <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700" />
        <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700" />
      </div>

      {role === 'TEACHER' && (
        <div className="space-y-2">
          <p className={`${titleSize} font-semibold text-slate-700 dark:text-slate-200`}>Ngân hàng câu hỏi · Toán 12</p>
          {[80, 55, 70].map((w, i) => (
            <div key={i} className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teacher dark:text-indigo-300 shrink-0" aria-hidden="true" />
              <span
                className="h-2 rounded-full bg-slate-100 dark:bg-slate-800"
                style={{ width: `${w}%` }}
              />
            </div>
          ))}
        </div>
      )}

      {role === 'STUDENT' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className={`${titleSize} font-semibold text-slate-700 dark:text-slate-200`}>Câu 7/20</p>
            <p className="font-mono text-xs font-bold text-student dark:text-emerald-300 animate-landing-timer">
              14:58
            </p>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full rounded-full bg-student animate-landing-progress" />
          </div>
          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {['A', 'B', 'C', 'D'].map((opt) => (
              <span
                key={opt}
                className={`flex items-center justify-center h-6 rounded-md text-[11px] font-bold ${
                  opt === 'B'
                    ? 'bg-student text-white'
                    : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                }`}
              >
                {opt}
              </span>
            ))}
          </div>
        </div>
      )}

      {role === 'PARENT' && (
        <div className="space-y-2.5">
          <p className={`${titleSize} font-semibold text-slate-700 dark:text-slate-200`}>Minh Anh · Lớp 9A</p>
          <div className="flex items-end gap-1.5 h-10">
            {[40, 55, 50, 70, 65, 85].map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded-t-sm bg-parent/70 dark:bg-parent/60"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Kiểm tra giữa kỳ · 8.5 điểm</p>
        </div>
      )}
    </div>
  );
}

export function LandingPage() {
  const { user } = useAuthStore();
  const [heroRole, setHeroRole] = useState<Role>('STUDENT');
  const [spotlightRole, setSpotlightRole] = useState<Role>('TEACHER');

  const dashboardHref =
    user?.role === 'ADMIN' ? '/admin' : user?.role === 'TEACHER' ? '/teacher/dashboard' : '/dashboard';

  const spotlight = SPOTLIGHT[spotlightRole];
  const SpotlightIcon = ROLE_META[spotlightRole].icon;

  return (
    <div className="min-h-screen bg-paper dark:bg-ink text-ink dark:text-slate-100">
      <header className="border-b border-slate-900/8 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="font-display text-lg font-bold tracking-tight shrink-0">
            OnThi247
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-ink/70 dark:text-slate-300">
            <a href="#quy-trinh" className="hover:text-ink dark:hover:text-white transition-colors">
              Quy trình
            </a>
            <a href="#vai-tro" className="hover:text-ink dark:hover:text-white transition-colors">
              Vai trò
            </a>
            <Link to="/register" className="hover:text-ink dark:hover:text-white transition-colors">
              Đăng ký
            </Link>
          </nav>

          <Link
            to={user ? dashboardHref : '/login'}
            className="px-4 py-2 text-sm font-semibold text-paper bg-ink hover:bg-ink/85 dark:bg-white dark:text-ink dark:hover:bg-white/85 rounded-lg transition-colors shrink-0"
          >
            {user ? 'Vào hệ thống' : 'Đăng nhập'}
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 pb-20 lg:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-7">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.08] [text-wrap:balance]">
              Một tài khoản.
              <br />
              Ba không gian riêng cho mỗi vai trò.
            </h1>
            <p className="text-base sm:text-lg text-ink/70 dark:text-slate-300 leading-relaxed max-w-xl">
              OnThi247 chia theo đúng việc từng người cần làm: giáo viên soạn đề và chấm bài bằng AI,
              học sinh luyện tới khi thuộc chứ không phải luyện cho có, phụ huynh theo dõi tiến bộ
              mà không cần hỏi han.
            </p>

            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-ink/5 dark:bg-white/5 w-fit">
              {ROLE_ORDER.map((r) => {
                const meta = ROLE_META[r];
                const Icon = meta.icon;
                const active = heroRole === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setHeroRole(r)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      active
                        ? `bg-white dark:bg-slate-900 ${meta.text} shadow-sm`
                        : 'text-ink/50 dark:text-slate-400 hover:text-ink/80 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    {meta.label}
                  </button>
                );
              })}
            </div>

            <div>
              <Link
                to={user ? dashboardHref : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-paper bg-ink hover:bg-ink/85 dark:bg-white dark:text-ink dark:hover:bg-white/85 rounded-lg transition-colors"
              >
                <span>{user ? 'Mở bảng điều khiển' : 'Bắt đầu miễn phí'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative h-[320px] sm:h-[360px]">
            {ROLE_ORDER.map((r, i) => {
              const isActive = heroRole === r;
              const offset = i - ROLE_ORDER.indexOf(heroRole);
              return (
                <div
                  key={r}
                  className="absolute inset-x-4 sm:inset-x-10 top-1/2 transition-all duration-300 ease-out"
                  style={{
                    transform: `translate(${offset * 18}px, calc(-50% + ${offset * 14}px)) rotate(${offset * 3}deg)`,
                    zIndex: isActive ? 20 : 10 - Math.abs(offset),
                    opacity: isActive ? 1 : 0.55,
                  }}
                >
                  <RoleMockCard role={r} size={isActive ? 'lg' : 'sm'} />
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-16 pt-8 border-t border-slate-900/8 dark:border-white/10 text-sm sm:text-base text-ink/60 dark:text-slate-400 max-w-3xl">
          4 dạng câu hỏi gồm một đáp án, nhiều đáp án, đúng/sai và điền số, hiển thị công thức LaTeX
          cho Toán Lý Hóa, chấm bài tự luận viết tay qua OCR, và xuất bảng điểm ra Excel chỉ với một lần bấm.
        </p>
      </section>

      {/* Quy trình */}
      <section id="quy-trinh" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="max-w-xl mb-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold [text-wrap:balance]">
            Một kỳ thi, năm bước, không cần rời khỏi OnThi247
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <ol className="lg:col-span-5 relative space-y-8 pl-12">
            {[
              ['Soạn đề', 'Chọn từ ngân hàng câu hỏi, hoặc tải tệp Word/PDF để AI tự tạo câu hỏi.'],
              ['Giao đề', 'Đặt thời gian, trộn đề, bật giám sát rồi chia sẻ link hoặc mã lớp.'],
              ['Học sinh làm bài', 'Đếm ngược, tự lưu đáp án liên tục, không mất bài khi mất mạng.'],
              ['Chấm tự động', 'Trắc nghiệm chấm ngay khi nộp, tự luận có gợi ý điểm từ AI.'],
              ['Xem báo cáo', 'Phổ điểm, câu sai nhiều nhất và bảng điểm Excel trong một màn hình.'],
            ].map(([title, desc], i, arr) => (
              <li key={title} className="relative">
                <span className="absolute -left-12 top-0 w-8 h-8 rounded-full bg-ink dark:bg-white text-paper dark:text-ink font-display font-bold text-sm flex items-center justify-center">
                  {i + 1}
                </span>
                {i < arr.length - 1 && (
                  <span className="absolute -left-[1.65rem] top-8 w-px h-[calc(100%+1rem)] bg-slate-900/10 dark:bg-white/15" />
                )}
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-ink/65 dark:text-slate-400 mt-1 leading-relaxed">{desc}</p>
              </li>
            ))}
          </ol>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-900/8 dark:border-white/10 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <p className="text-sm font-semibold text-ink/70 dark:text-slate-300">Đề thi · Giải tích 12 · Câu 7/20</p>
                <p className="font-mono text-base font-bold text-student dark:text-emerald-300 animate-landing-timer">
                  14:58
                </p>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-6">
                <div className="h-full rounded-full bg-student animate-landing-progress" />
              </div>
              <p className="text-sm sm:text-base leading-relaxed mb-5">
                Cho hàm số <span className="font-mono">f(x) = x³ − 3x + 1</span>. Giá trị cực đại của hàm số là:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  ['A', 'f(−1) = 3'],
                  ['B', 'f(1) = −1'],
                  ['C', 'f(0) = 1'],
                  ['D', 'f(2) = 3'],
                ].map(([opt, val]) => (
                  <div
                    key={opt}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm ${
                      opt === 'A'
                        ? 'border-student bg-student/8 dark:bg-student/15'
                        : 'border-slate-900/8 dark:border-white/10'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        opt === 'A' ? 'bg-student text-white' : 'bg-slate-100 dark:bg-slate-800 text-ink/50 dark:text-slate-400'
                      }`}
                    >
                      {opt}
                    </span>
                    <span className="font-mono">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vai trò */}
      <section id="vai-tro" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {ROLE_ORDER.map((r) => {
            const meta = ROLE_META[r];
            const Icon = meta.icon;
            const active = spotlightRole === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setSpotlightRole(r)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                  active
                    ? `${meta.border} ${meta.soft} ${meta.text}`
                    : 'border-slate-900/8 dark:border-white/10 text-ink/60 dark:text-slate-400 hover:text-ink dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {meta.label}
              </button>
            );
          })}
        </div>

        <div
          key={spotlightRole}
          className={`rounded-2xl p-8 sm:p-10 border ${ROLE_META[spotlightRole].border}/30 ${ROLE_META[spotlightRole].soft}`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className={`inline-flex items-center justify-center w-11 h-11 rounded-xl ${ROLE_META[spotlightRole].bg} text-white`}>
                <SpotlightIcon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-bold [text-wrap:balance]">{spotlight.headline}</h3>
              <ul className="space-y-3">
                {spotlight.points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm sm:text-base text-ink/75 dark:text-slate-300">
                    <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${ROLE_META[spotlightRole].text}`} aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-5">
              <RoleMockCard role={spotlightRole} size="lg" />
            </div>
          </div>
        </div>
      </section>

      {/* Tin cậy */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <ShieldCheck className="w-5 h-5 text-ink/60 dark:text-slate-400" aria-hidden="true" />
            <h3 className="font-semibold">Giám sát khi cần nghiêm túc</h3>
            <p className="text-sm text-ink/65 dark:text-slate-400 leading-relaxed">
              Ghi nhận số lần chuyển tab, khoá màn hình toàn phần, đặt mật khẩu phòng thi cho những
              bài kiểm tra tính điểm thật.
            </p>
          </div>
          <div className="space-y-3">
            <FileSpreadsheet className="w-5 h-5 text-ink/60 dark:text-slate-400" aria-hidden="true" />
            <h3 className="font-semibold">Ngân hàng câu hỏi chuẩn hóa</h3>
            <p className="text-sm text-ink/65 dark:text-slate-400 leading-relaxed">
              Phân loại theo môn, chương và độ khó. Nhập hàng loạt từ Excel hoặc để AI đọc tệp giáo án có sẵn.
            </p>
          </div>
          <div className="space-y-3">
            <Brain className="w-5 h-5 text-ink/60 dark:text-slate-400" aria-hidden="true" />
            <h3 className="font-semibold">AI hiểu đúng môn học</h3>
            <p className="text-sm text-ink/65 dark:text-slate-400 leading-relaxed">
              Câu hỏi sinh ra bám sát nội dung tệp gốc, kèm trích đoạn nguồn để giáo viên đối chiếu trước khi lưu.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink dark:bg-white/5">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-paper dark:text-white [text-wrap:balance] max-w-lg mx-auto">
            Sẵn sàng đổi cách lớp bạn ôn thi chưa?
          </h2>
          <div className="mt-8">
            <Link
              to={user ? dashboardHref : '/register'}
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-ink bg-paper hover:bg-white rounded-lg transition-colors"
            >
              <span>{user ? 'Mở bảng điều khiển' : 'Tạo tài khoản miễn phí'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-900/8 dark:border-white/10 py-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-ink/50 dark:text-slate-500">
          <p>© 2026 OnThi247. Nền tảng ôn thi trắc nghiệm trực tuyến.</p>
          <div className="flex items-center gap-6">
            <Link to="/login" className="hover:text-ink dark:hover:text-white">
              Đăng nhập
            </Link>
            <Link to="/register" className="hover:text-ink dark:hover:text-white">
              Đăng ký
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
