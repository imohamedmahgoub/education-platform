
const subjects = ["الرياضيات", "الفيزياء", "الكيمياء", "الأحياء", "اللغة العربية"];

export default function Home() {
  return (
    <main dir="rtl" className="min-h-screen overflow-hidden bg-[#F8FAFC] text-[#14213D]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#155EEF] text-xl font-black text-white">
              E
            </span>
            <span className="text-2xl font-extrabold tracking-tight text-[#14213D]">
              Edu<span className="text-[#155EEF]">Hub</span>
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 lg:flex">
            <a href="#" className="text-[#155EEF]">الرئيسية</a>
            <a href="#subjects" className="transition hover:text-[#155EEF]">المواد الدراسية</a>
            <a href="#teachers" className="transition hover:text-[#155EEF]">المدرسون</a>
            <a href="#courses" className="transition hover:text-[#155EEF]">الكورسات</a>
            <a href="#live" className="transition hover:text-[#155EEF]">المحاضرات المباشرة</a>
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            <button className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50">
              EN
            </button>
            <a href="#login" className="rounded-xl px-4 py-2 text-sm font-bold text-[#155EEF]">
              تسجيل الدخول
            </a>
            <a
              href="#register"
              className="rounded-xl bg-[#155EEF] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-[#1049C7]"
            >
              إنشاء حساب
            </a>
          </div>

          <button
            aria-label="فتح القائمة"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-xl lg:hidden"
          >
            ☰
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-2 lg:px-8">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-bold text-[#155EEF]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#155EEF]" />
              مستقبلك الدراسي يبدأ من هنا
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.35] tracking-tight text-[#14213D] sm:text-5xl lg:text-6xl">
              اتعلم صح،
              <br />
              <span className="text-[#155EEF]">وحقق اللي بتحلم بيه</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-9 text-slate-500">
              كل اللي تحتاجه عشان تتفوق في مكان واحد. اتعلم مع مدرسين متميزين،
              واحضر محاضرات مباشرة، وابدأ رحلتك التعليمية بطريقتك.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a
                href="#courses"
                className="rounded-2xl bg-[#155EEF] px-7 py-4 text-center font-bold text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-[#1049C7]"
              >
                اكتشف الكورسات ←
              </a>
              <a
                href="#teachers"
                className="rounded-2xl border border-slate-200 bg-white px-7 py-4 text-center font-bold text-[#14213D] transition hover:border-blue-200 hover:bg-blue-50"
              >
                تصفح المدرسين
              </a>
            </div>

            {/* Search */}
            <div className="mt-10 flex max-w-xl flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl shadow-slate-200/60 sm:flex-row">
              <div className="flex flex-1 items-center gap-3 px-3">
                <span className="text-xl text-slate-400">⌕</span>
                <input
                  type="search"
                  placeholder="ابحث عن مدرس أو مادة أو كورس..."
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>
              <button className="rounded-xl bg-[#14213D] px-7 py-3 font-bold text-white transition hover:bg-[#253B63]">
                ابحث الآن
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-slate-500">
              <span>✓ مدرسون متخصصون</span>
              <span>✓ محاضرات مباشرة</span>
              <span>✓ تعلم في أي وقت</span>
            </div>
          </div>

          {/* Illustration */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-8 top-4 h-32 w-32 rounded-full bg-cyan-200/60 blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-orange-200/60 blur-3xl" />

            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#155EEF] via-[#2878F0] to-[#65C9E8] p-6 shadow-2xl shadow-blue-200 sm:p-10">
              <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
              <div className="absolute -bottom-20 -right-12 h-64 w-64 rounded-full border-[35px] border-white/10" />

              <div className="relative flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-bold text-white backdrop-blur">
                  رحلتك نحو التفوق
                </span>
                <span className="text-3xl">✦</span>
              </div>

              <div className="relative flex min-h-[310px] items-center justify-center py-8 sm:min-h-[370px]">
                <div className="absolute left-2 top-8 rotate-[-8deg] rounded-2xl bg-white p-4 shadow-xl sm:left-5">
                  <div className="text-xs font-bold text-slate-400">إنجازك اليوم</div>
                  <div className="mt-1 text-2xl font-black text-[#155EEF]">85%</div>
                  <div className="mt-2 h-2 w-24 overflow-hidden rounded-full bg-blue-100">
                    <div className="h-full w-[85%] rounded-full bg-[#155EEF]" />
                  </div>
                </div>

                <div className="absolute bottom-7 right-0 rotate-[7deg] rounded-2xl bg-white p-4 shadow-xl sm:right-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-xl">📚</span>
                    <div>
                      <div className="text-xs text-slate-400">جاهز للتعلم؟</div>
                      <div className="text-sm font-extrabold text-[#14213D]">ابدأ الآن</div>
                    </div>
                  </div>
                </div>

                <div className="relative flex flex-col items-center">
                  <div className="relative flex h-36 w-36 items-center justify-center rounded-full bg-[#FFE2C5] shadow-inner sm:h-44 sm:w-44">
                    <div className="absolute left-7 top-16 h-3 w-3 rounded-full bg-[#14213D]" />
                    <div className="absolute right-7 top-16 h-3 w-3 rounded-full bg-[#14213D]" />
                    <div className="absolute top-3 h-14 w-32 rounded-t-full bg-[#24334F] sm:w-40" />
                    <div className="absolute bottom-8 h-3 w-8 rounded-full border-b-4 border-[#D47755]" />
                    <span className="absolute -top-7 text-4xl">✦</span>
                  </div>
                  <div className="-mt-3 h-32 w-52 rounded-t-[5rem] bg-[#FFB45C] shadow-lg sm:h-36 sm:w-60" />
                  <div className="-mt-14 h-20 w-64 rounded-2xl border-[8px] border-[#E7F5FF] bg-[#14213D] shadow-2xl sm:w-72">
                    <div className="flex h-full items-center justify-center gap-3">
                      <span className="text-2xl text-white">▶</span>
                      <span className="text-sm font-bold text-white">ابدأ رحلة التعلم</span>
                    </div>
                  </div>
                  <div className="h-3 w-72 rounded-b-xl bg-white/80 sm:w-80" />
                </div>
              </div>

              <div className="relative flex items-center justify-between border-t border-white/20 pt-5 text-sm font-semibold text-white">
                <span>تعلم • تطور • تفوق</span>
                <span className="text-xl">✧</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subjects */}
      <section id="subjects" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold text-[#155EEF]">ابدأ من هنا</p>
            <h2 className="text-3xl font-black text-[#14213D]">اختار مادتك الدراسية</h2>
            <p className="mt-3 text-slate-500">كل المواد اللي تحتاجها عشان تحقق أفضل نتيجة.</p>
          </div>
          <a href="#courses" className="font-bold text-[#155EEF]">كل المواد ←</a>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {subjects.map((subject, index) => (
            <a
              href="#courses"
              key={subject}
              className="group rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <span className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${index % 2 === 0 ? "bg-blue-50" : "bg-orange-50"}`}>
                {["📐", "⚛️", "🧪", "🧬", "📖"][index]}
              </span>
              <span className="font-extrabold text-[#14213D] group-hover:text-[#155EEF]">{subject}</span>
            </a>
          ))}
        </div>
      </section>

      {/* Placeholder sections for next steps */}
      <section id="teachers" className="bg-white px-5 py-16 text-center">
        <h2 className="text-3xl font-black text-[#14213D]">اتعلم مع مدرسين متميزين</h2>
        <p className="mt-3 text-slate-500">قريبًا هتقدر تكتشف المدرسين وتتعرف على خبراتهم وكورساتهم.</p>
      </section>

      <section id="courses" className="px-5 py-16 text-center">
        <h2 className="text-3xl font-black text-[#14213D]">الكورسات التعليمية</h2>
        <p className="mt-3 text-slate-500">هنضيف هنا الكورسات المتاحة وتفاصيلها وأسعارها.</p>
      </section>

      <section id="live" className="bg-[#14213D] px-5 py-14 text-center text-white">
        <h2 className="text-3xl font-black">مستعد تبدأ رحلتك التعليمية؟</h2>
        <p className="mt-3 text-blue-100">انضم لطلابنا وابدأ التعلم بالطريقة اللي تناسبك.</p>
        <a href="#register" className="mt-7 inline-flex rounded-xl bg-white px-7 py-3 font-bold text-[#155EEF]">
          ابدأ الآن
        </a>
      </section>

      <footer className="bg-[#0D172B] px-5 py-7 text-center text-sm text-slate-400">
        © 2026 EduHub. جميع الحقوق محفوظة.
      </footer>
    </main>
  );
}
