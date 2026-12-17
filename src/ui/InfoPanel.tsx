import { Activity, ArrowUpDown, MoveHorizontal, Play, Square, X } from 'lucide-react';
import { LAB_MACHINES } from '../interaction/AnimatedMachines';
import { CkasMode, useAppStore } from '../store/useAppStore';

export function InfoPanel() {
  const selectedId = useAppStore((s) => s.selectedMachineId);
  const setSelectedMachineId = useAppStore((s) => s.setSelectedMachineId);
  const machineActive = useAppStore((s) => s.machineActive);
  const toggleMachineMotion = useAppStore((s) => s.toggleMachineMotion);
  const ckasMode = useAppStore((s) => s.ckasMode);
  const setCkasMode = useAppStore((s) => s.setCkasMode);
  const language = useAppStore((s) => s.settings.language);

  if (!selectedId) return null;
  const machine = LAB_MACHINES.find((m) => m.id === selectedId);
  if (!machine) return null;

  const isActive = !!machineActive[machine.id];
  const isVi = language === 'vi';

  const close = () => {
    setSelectedMachineId(null);
    window.dispatchEvent(new Event('mechsim:request-lock'));
  };

  return (
    <aside className="fixed bottom-4 right-4 top-16 z-30 flex w-[92vw] max-w-[390px] flex-col border border-neutral-700/80 bg-neutral-950/90 text-neutral-100 shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-neutral-800 p-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-sky-400">
            {machine.type === 'robot'
              ? isVi
                ? 'ROBOT CƠ ĐIỆN TỬ'
                : 'MECHATRONICS ROBOT'
              : isVi
                ? 'THIẾT BỊ MÔ PHỎNG'
                : 'SIMULATION EQUIPMENT'}
          </div>
          <h2 className="mt-1 text-base font-semibold leading-snug text-white">
            {machine.name[language]}
          </h2>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close panel"
          className="p-1 text-neutral-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs leading-relaxed text-neutral-300">
        {/* Live Motion Control Card */}
        {machine.hasMotion && (
          <div className="border border-sky-500/40 bg-sky-500/10 p-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-sky-300">
                <Activity className="h-3.5 w-3.5" />
                {isVi ? 'ĐIỀU KHIỂN CHUYỂN ĐỘNG' : 'MOTION CONTROL'}
              </span>
              <span
                className={`font-mono text-[10px] ${
                  isActive ? 'text-emerald-400' : 'text-neutral-400'
                }`}
              >
                {isActive
                  ? isVi
                    ? 'ĐANG CHẠY'
                    : 'ACTIVE'
                  : isVi
                    ? 'ĐANG DỪNG'
                    : 'IDLE'}
              </span>
            </div>

            {machine.id === 'ckas' ? (
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {(
                  [
                    ['demo', isVi ? '6-DOF Tổng hợp' : '6-DOF Demo', Play],
                    ['heave', isVi ? 'Nâng / Hạ' : 'Heave Up/Down', ArrowUpDown],
                    ['roll', isVi ? 'Lắc Trái / Phải' : 'Roll Left/Right', MoveHorizontal],
                    ['idle', isVi ? 'Dừng về gốc 0' : 'Stop / Center 0', Square],
                  ] as [CkasMode, string, typeof Play][]
                ).map(([mode, label, Icon]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setCkasMode(mode)}
                    className={`inline-flex items-center justify-center gap-1.5 border px-2.5 py-2 text-[11px] font-medium transition ${
                      ckasMode === mode
                        ? 'border-sky-400 bg-sky-500/25 text-white'
                        : 'border-neutral-700 bg-neutral-900/90 text-neutral-300 hover:border-neutral-500 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => toggleMachineMotion(machine.id)}
                className={`mt-2.5 flex w-full items-center justify-center gap-2 border py-2 text-xs font-medium transition ${
                  isActive
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                    : 'border-sky-400 bg-sky-500/25 text-white hover:bg-sky-500/35'
                }`}
              >
                {isActive ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>
                  {isActive
                    ? isVi
                      ? 'Dừng chuyển động'
                      : 'Stop Motion'
                    : isVi
                      ? 'Bật chuyển động khớp thật'
                      : 'Start Joint Motion'}
                </span>
              </button>
            )}
          </div>
        )}

        <p className="text-neutral-200">{machine.shortDesc[language]}</p>

        <section>
          <h3 className="mb-1 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
            {isVi ? 'Mục tiêu nghiên cứu' : 'Research Objective'}
          </h3>
          <p>{machine.objective[language]}</p>
        </section>

        <section>
          <h3 className="mb-1 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
            {isVi ? 'Nguyên lý hoạt động' : 'Working Principle'}
          </h3>
          <p>{machine.principle[language]}</p>
        </section>

        <section>
          <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
            {isVi ? 'Thành phần chính' : 'Key Components'}
          </h3>
          <ul className="list-disc space-y-1 pl-4">
            {machine.components[language].map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
            {isVi ? 'Công nghệ sử dụng' : 'Technologies'}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {machine.technologies.map((tech) => (
              <span
                key={tech}
                className="border border-neutral-700 bg-neutral-900 px-2 py-0.5 font-mono text-[10px] text-sky-300"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Footer */}
      <div className="border-t border-neutral-800 px-4 py-2.5 text-[11px] font-mono text-neutral-400">
        {isVi ? 'Nhấn ESC để đóng và tiếp tục di chuyển' : 'Press ESC to close and resume walking'}
      </div>
    </aside>
  );
}
