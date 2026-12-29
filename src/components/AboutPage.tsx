export function AboutPage() {
  const highlights = [
    { value: '20', label: 'Live clock styles' },
    { value: '5', label: 'Style categories' },
    { value: '3', label: 'Precision time modes' },
    { value: '100%', label: 'Local & private' },
  ];

  const features = [
    {
      title: 'Clock',
      description:
        'Synchronized directly to your device local time with smooth sweeping hands, realistic dial depth, date and timezone display, and instant switching between 12-hour and 24-hour formats.',
    },
    {
      title: '20 Clock styles',
      description:
        'Browse Classic, Premium, Futuristic, Creative, and Minimal designs inside the live gallery. Preview any style full size and customize brightness, neon colors, dot colors, particle density, and gradients.',
    },
    {
      title: 'Stopwatch',
      description:
        'Full-screen chronograph and digital stopwatch engineered for background accuracy. Record unlimited lap splits with automatic fastest and slowest lap highlights plus keyboard shortcuts.',
    },
    {
      title: 'Countdown timer',
      description:
        'Set hours, minutes, and seconds with quick presets from 1 minute to 1 hour. Stays accurate in the background while you navigate other pages and plays a soft completion chime you can mute anytime.',
    },
    {
      title: 'Full-screen responsive layout',
      description:
        'Automatically adapts across desktop monitors, tablets, and mobile screens in both portrait and landscape orientations. Clocks scale smoothly to fill available space without clipping or distortion.',
    },
    {
      title: 'Controls & privacy',
      description:
        'The top-left menu icon fades away after 10 seconds of inactivity for a distraction-free display and reappears on any pointer or key movement. Light and dark modes live in the menu, and every preference stays in your browser with no accounts or tracking.',
    },
  ];

  const shortcuts = [
    { key: 'Space', action: 'Start or pause the stopwatch' },
    { key: 'L', action: 'Record a lap while the stopwatch is running' },
    { key: 'R', action: 'Reset elapsed time on the stopwatch' },
    { key: 'Esc', action: 'Close the navigation menu or preview modal' },
  ];

  return (
    <section
      aria-label="About us"
      className="flex w-full flex-1 flex-col justify-between pb-8"
    >
      {/* Hero Header */}
      <div>
        <header className="border-b border-[#E2E5EA] pb-10 dark:border-[#22262F]">
          <p className="text-[13px] font-medium tracking-[0.04em] text-[#D93829] dark:text-[#F05242]">
            About us · Vaazhka Oru Vattam Da
          </p>
          <h1 className="mt-3 max-w-4xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[#111318] dark:text-[#F2F4F7]">
            Built for quiet, full-screen timekeeping on every screen.
          </h1>
          <p className="mt-4 max-w-3xl text-[clamp(1rem,1.5vw,1.15rem)] leading-relaxed text-[#5B616E] dark:text-[#959CA8]">
            <strong className="font-medium text-[#111318] dark:text-[#F2F4F7]">Vaazhka Oru Vattam Da</strong> is designed to feel like a calm, physical instrument on your desk or wall—combining realistic analog craftsmanship, expressive digital displays, a background-accurate stopwatch, and a dependable countdown timer without clutter, ads, or accounts.
          </p>
        </header>

        {/* Key Numbers Strip */}
        <dl className="grid grid-cols-2 gap-y-6 border-b border-[#E2E5EA] py-8 sm:grid-cols-4 dark:border-[#22262F]">
          {highlights.map((item) => (
            <div key={item.label} className="pr-6">
              <dt className="text-[13px] text-[#5B616E] dark:text-[#959CA8]">
                {item.label}
              </dt>
              <dd className="tabular-time mt-1 text-[clamp(1.75rem,3vw,2.6rem)] leading-none font-semibold tracking-[-0.03em] text-[#111318] dark:text-[#F2F4F7]">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Full-Width Feature Grid */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 border-b border-[#E2E5EA] py-10 md:grid-cols-2 xl:grid-cols-3 dark:border-[#22262F]">
          {features.map((feature) => (
            <div key={feature.title} className="flex flex-col">
              <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[#111318] dark:text-[#F2F4F7]">
                {feature.title}
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#5B616E] dark:text-[#959CA8]">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Keyboard Shortcuts Reference */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-4">
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#111318] dark:text-[#F2F4F7]">
            Keyboard shortcuts
          </h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#5B616E] dark:text-[#959CA8]">
            Control timing and navigation directly from your keyboard on desktop.
          </p>
        </div>

        <dl className="divide-y divide-[#E2E5EA] border-t border-b border-[#E2E5EA] lg:col-span-8 dark:divide-[#22262F] dark:border-[#22262F]">
          {shortcuts.map((item) => (
            <div
              key={item.key}
              className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <dt className="font-mono text-[13px] font-medium text-[#111318] dark:text-[#F2F4F7]">
                <kbd className="inline-flex min-w-[60px] items-center justify-center rounded-md border border-[#D7DBE2] bg-white px-2.5 py-1 text-[12px] font-medium text-[#111318] shadow-[0_1px_1px_rgba(17,19,24,0.05)] dark:border-[#2B313D] dark:bg-[#14161B] dark:text-[#F2F4F7] dark:shadow-none">
                  {item.key}
                </kbd>
              </dt>
              <dd className="text-[14px] text-[#5B616E] dark:text-[#959CA8]">
                {item.action}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
