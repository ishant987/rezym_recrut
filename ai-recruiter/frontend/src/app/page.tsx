export default function Home() {
  return (
    <div className="min-h-screen bg-surface text-on-surface font-body selection:bg-primary-container">
      {/* Extracted from landing.html */}
      
{/* TopNavBar */}
<nav className="bg-[#f4f6ff] dark:bg-slate-950 flex justify-between items-center w-full px-8 h-16 fixed top-0 z-50 font-manrope tracking-tight text-on-surface">
<div className="flex items-center gap-8">
<span className="text-xl font-bold text-[#203044] dark:text-white">Cognitive Concierge</span>
<div className="hidden md:flex items-center gap-6">
<a className="text-[#4d5d73] dark:text-slate-400 font-medium hover:text-[#4a40e0] transition-colors duration-200" href="#">Dashboard</a>
<a className="text-[#4d5d73] dark:text-slate-400 font-medium hover:text-[#4a40e0] transition-colors duration-200" href="#">Jobs</a>
<a className="text-[#4d5d73] dark:text-slate-400 font-medium hover:text-[#4a40e0] transition-colors duration-200" href="#">Talent</a>
<a className="text-[#4d5d73] dark:text-slate-400 font-medium hover:text-[#4a40e0] transition-colors duration-200" href="#">Analytics</a>
</div>
</div>
<div className="flex items-center gap-4">
<div className="hidden md:flex items-center gap-2 mr-4">
<span className="material-symbols-outlined text-on-surface-variant cursor-pointer p-2 hover:bg-surface-container rounded-full transition-colors">notifications</span>
<span className="material-symbols-outlined text-on-surface-variant cursor-pointer p-2 hover:bg-surface-container rounded-full transition-colors">settings</span>
</div>
<button className="bg-primary hover:bg-primary-dim text-on-primary px-6 py-2 rounded-md font-semibold transition-transform scale-95 active:scale-90">Request Demo</button>
</div>
</nav>
{/* Main Content */}
<main className="pt-16">
{/* Hero Section */}
<section className="relative bg-surface overflow-hidden pt-20 pb-32">
<div className="max-w-7xl mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
<div className="z-10">
<span className="inline-block px-4 py-1.5 mb-6 text-xs font-bold tracking-widest text-primary uppercase bg-primary-container/20 rounded-full">AI-POWERED RECRUITMENT</span>
<h1 className="text-6xl lg:text-7xl font-headline font-extrabold text-on-surface leading-[1.1] tracking-tight mb-8">
                        Hire <span className="text-primary italic">Smarter</span>,<br/>Hire Faster with AI
                    </h1>
<p className="text-xl text-on-surface-variant mb-10 max-w-lg leading-relaxed">
                        The Cognitive Concierge transforms your talent pipeline into a high-precision intelligence flow, matching top-tier candidates to your exact needs.
                    </p>
<div className="flex flex-wrap gap-4">
<a href="/room.html" className="inline-block bg-primary hover:bg-primary-dim text-on-primary px-8 py-4 rounded-md font-bold text-lg shadow-lg shadow-primary/20 transition-all transform hover:-translate-y-1">Live Interview Room</a>
<button className="bg-surface-container-high text-primary px-8 py-4 rounded-md font-bold text-lg hover:bg-surface-container-highest transition-colors">Watch How It Works</button>
</div>
</div>
<div className="relative">
<div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl">
<img className="w-full aspect-[4/3] object-cover" data-alt="Futuristic digital interface showing AI scanning a network of professional profiles with glowy connecting nodes in navy and indigo" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAg2J1ryy9JHhlY30sCYsLpG1nrm1L1Fa1an2R3Fx0fAM4qDAvIK5qO6Ozpv17x-0S8Ahr6XlOZ72XUEA1yCzNa90th8l41lHdr1Qh7xI0nC-JNyE3o71PhySwoFPwvqiptBeM2URGddMFizU09vnF1nx5rCAhMF-rKCXyT9f8BldZd0oT6MByCbm90PCyJAMQvQPVTqaSd-iWTLSovSzRFWw_yZIX3rbNdkJF4CtnGgU2IvCKe2AXfHBvw7NSSZWd1OKx2MNHh5Rex"/>
{/* Glassmorphic Overlay Card */}
<div className="glass-card absolute bottom-6 -left-6 p-6 rounded-xl border border-white/20 shadow-xl max-w-xs hidden md:block">
<div className="flex items-center gap-3 mb-4">
<div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center">
<span className="material-symbols-outlined text-on-tertiary-fixed">psychology</span>
</div>
<div>
<p className="text-xs font-bold text-on-surface opacity-60 uppercase tracking-wider">Candidate Insight</p>
<p className="text-sm font-bold text-on-surface">98% Fit Match Found</p>
</div>
</div>
<div className="space-y-2">
<div className="h-2 w-full bg-on-surface/10 rounded-full overflow-hidden">
<div className="h-full bg-primary w-[98%]"></div>
</div>
<p className="text-[10px] text-on-surface-variant leading-tight">AI identified unique synergy between candidate expertise and role-specific technical requirements.</p>
</div>
</div>
</div>
{/* Decorative Background Element */}
<div className="absolute -top-12 -right-12 w-64 h-64 bg-primary-fixed/20 rounded-full blur-3xl -z-10"></div>
<div className="absolute -bottom-12 -left-12 w-48 h-48 bg-tertiary-fixed/20 rounded-full blur-2xl -z-10"></div>
</div>
</div>
</section>
{/* AI Matching Section (The Intelligence Flow) */}
<section className="py-24 bg-surface-container-low">
<div className="max-w-7xl mx-auto px-8">
<div className="text-center mb-16">
<h2 className="text-4xl font-headline font-extrabold text-on-surface mb-4">Precision Intelligence Flow</h2>
<p className="text-on-surface-variant max-w-2xl mx-auto">How our neural engine distills thousands of resumes into your next perfect hire.</p>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center relative">
{/* Step 1 */}
<div className="bg-surface-container-lowest p-8 rounded-2xl border-l-4 border-primary shadow-sm h-full">
<div className="text-primary-fixed-dim font-black text-4xl mb-4 opacity-30">01</div>
<h3 className="text-xl font-bold mb-3">Deep Context Analysis</h3>
<p className="text-on-surface-variant text-sm leading-relaxed">AI reads beyond keywords, understanding the nuance of project experience and career trajectory across multiple resumes simultaneously.</p>
</div>
{/* Step 2 (Highlighted) */}
<div className="bg-surface-container-highest p-8 rounded-2xl border-l-4 border-tertiary shadow-md h-full transform md:scale-110 z-10">
<div className="text-tertiary font-black text-4xl mb-4 opacity-30">02</div>
<h3 className="text-xl font-bold mb-3">Neural Score Matching</h3>
<p className="text-on-surface-variant text-sm leading-relaxed">Every profile is scored against your specific job DNA, including soft skills, culture fit, and technical proficiency using predictive modeling.</p>
</div>
{/* Step 3 */}
<div className="bg-surface-container-lowest p-8 rounded-2xl border-l-4 border-primary-fixed-dim shadow-sm h-full">
<div className="text-primary-fixed-dim font-black text-4xl mb-4 opacity-30">03</div>
<h3 className="text-xl font-bold mb-3">Curated Concierge Delivery</h3>
<p className="text-on-surface-variant text-sm leading-relaxed">Only the top 1% of matches reach your dashboard, complete with detailed AI summaries and interview strategy recommendations.</p>
</div>
</div>
{/* Visual Diagram placeholder */}
<div className="mt-20 rounded-3xl overflow-hidden bg-on-surface relative p-12">
<img className="absolute inset-0 w-full h-full object-cover opacity-40" data-alt="Abstract visualization of data flowing from a chaotic cloud of documents into a refined, structured stream of golden profile silhouettes" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBTuuvfIBtHQ87fjlk-t5goV9IpCUMCesVAS95xbT3GR1oFUio0LFecKTdK0pg6VYF_1M7HCZX8bpHqFUA75p0Zxv9lqzLTBZh85CAVYZ5as0NDVsQdioy5a6kOVxAz0tvByhKNVgcNVvtXHG214iZUFh8knYjAQO1RWwW4lSBxCylCrcCz_GpBY_DskaRS2ahvqvPzxozwkmYF4WvnftqowOgqPDkRbZpmFFe4yfVYtomumdW5yt5PNAwdyMPxha5TiEKmFb9uZX1Q"/>
<div className="relative z-10 flex flex-col items-center justify-center text-center py-20">
<div className="bg-primary/20 backdrop-blur-md px-6 py-3 rounded-full border border-primary/30 text-primary-fixed font-bold mb-6">LIVE PROCESSING ENGINE</div>
<h3 className="text-white text-3xl font-headline font-bold mb-4">Watching 10,000+ Profiles in Real-Time</h3>
<p className="text-on-primary/60 max-w-xl mx-auto mb-8">Our engine never sleeps, constantly re-evaluating matches as your job requirements evolve or new talent enters the market.</p>
<button className="bg-white text-on-surface px-8 py-3 rounded-md font-bold hover:bg-surface-container transition-colors">Explore the Dashboard</button>
</div>
</div>
</div>
</section>
{/* Key Benefits */}
<section className="py-24 bg-surface">
<div className="max-w-7xl mx-auto px-8">
<div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
<div className="max-w-xl">
<h2 className="text-4xl font-headline font-extrabold text-on-surface mb-4">Elevate Every Aspect of Recruiting</h2>
<p className="text-on-surface-variant">Stop fighting legacy systems. Start leveraging autonomous intelligence.</p>
</div>
<div className="h-1 bg-surface-container-high flex-grow mx-12 hidden md:block mb-4"></div>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-12">
{/* Benefit 1 */}
<div className="flex flex-col">
<div className="w-16 h-16 bg-surface-container-low rounded-xl flex items-center justify-center mb-6">
<span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
</div>
<h3 className="text-xl font-bold mb-4">Automated Screening</h3>
<p className="text-on-surface-variant leading-relaxed mb-6">Reduce manual resume review time by 90%. Our AI pre-interviews candidates to verify core qualifications before you ever see them.</p>
<ul className="space-y-3">
<li className="flex items-center gap-2 text-sm font-semibold text-on-surface"><span className="material-symbols-outlined text-tertiary text-lg">check_circle</span> Bias-free evaluation</li>
<li className="flex items-center gap-2 text-sm font-semibold text-on-surface"><span className="material-symbols-outlined text-tertiary text-lg">check_circle</span> Instant response handling</li>
</ul>
</div>
{/* Benefit 2 */}
<div className="flex flex-col">
<div className="w-16 h-16 bg-surface-container-low rounded-xl flex items-center justify-center mb-6">
<span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>target</span>
</div>
<h3 className="text-xl font-bold mb-4">Precision Matching</h3>
<p className="text-on-surface-variant leading-relaxed mb-6">Go beyond skills. We match for behavioral traits, growth potential, and specific project histories that correlate with your top performers.</p>
<ul className="space-y-3">
<li className="flex items-center gap-2 text-sm font-semibold text-on-surface"><span className="material-symbols-outlined text-tertiary text-lg">check_circle</span> Predictive retention modeling</li>
<li className="flex items-center gap-2 text-sm font-semibold text-on-surface"><span className="material-symbols-outlined text-tertiary text-lg">check_circle</span> Cultural alignment mapping</li>
</ul>
</div>
{/* Benefit 3 */}
<div className="flex flex-col">
<div className="w-16 h-16 bg-surface-container-low rounded-xl flex items-center justify-center mb-6">
<span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
</div>
<h3 className="text-xl font-bold mb-4">Recruiter Efficiency</h3>
<p className="text-on-surface-variant leading-relaxed mb-6">Empower your team to focus on building relationships. We handle the logistical noise, scheduling, and data entry automatically.</p>
<ul className="space-y-3">
<li className="flex items-center gap-2 text-sm font-semibold text-on-surface"><span className="material-symbols-outlined text-tertiary text-lg">check_circle</span> Auto-scheduling engine</li>
<li className="flex items-center gap-2 text-sm font-semibold text-on-surface"><span className="material-symbols-outlined text-tertiary text-lg">check_circle</span> Dynamic pipeline reporting</li>
</ul>
</div>
</div>
</div>
</section>
{/* Testimonials */}
<section className="py-24 bg-surface-container">
<div className="max-w-7xl mx-auto px-8">
<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
<div>
<h2 className="text-4xl font-headline font-extrabold text-on-surface mb-6">What Industry Leaders Are Saying</h2>
<p className="text-on-surface-variant mb-12">Join 500+ enterprises who have revolutionized their hiring flow with the Cognitive Concierge.</p>
<div className="flex gap-12">
<div>
<p className="text-4xl font-headline font-extrabold text-primary mb-2">42%</p>
<p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Faster Hire Time</p>
</div>
<div className="w-px bg-outline-variant/20 h-12"></div>
<div>
<p className="text-4xl font-headline font-extrabold text-primary mb-2">2.5x</p>
<p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Quality of Hire</p>
</div>
</div>
</div>
<div className="space-y-8">
{/* Testimonial 1 */}
<div className="bg-surface-container-lowest p-8 rounded-2xl shadow-sm relative">
<span className="material-symbols-outlined text-primary/10 text-6xl absolute top-4 right-4">format_quote</span>
<p className="text-lg italic text-on-surface mb-6 relative z-10">&quot;The AI match score is uncanny. It identified a candidate we would have otherwise skipped who turned out to be our top engineer this year.&quot;</p>
<div className="flex items-center gap-4">
<img className="w-12 h-12 rounded-full object-cover" data-alt="Professional headshot of a female tech executive in a brightly lit modern office" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBiAa-Mch7MiUZP9XQWBLxYEXf-strIBqrDv9p9hi0pA1mKFxcm1WWbGYevLCoReydUQSf6yovhjBh-HxvQOpAmf2yuAOXTRV-1JBhNqZj73yI9P-e8Mf4L-KQDrEVA3BQFJ5gIfxM3E9uxfAfQAHmxvXWwtCNitXORhkU0mdRj9m6Xb3uPrDrBzE5tkd0vmKMPvkQe-1aN2noN2EgWsWvnKv7oex86_n6QHwVQtC5aK6nrfocgePbJQfi_LigvaaUQIaya0l1dgGA_"/>
<div>
<p className="font-bold text-on-surface">Sarah Chen</p>
<p className="text-sm text-on-surface-variant">VP of Talent, Nexus Labs</p>
</div>
</div>
</div>
{/* Testimonial 2 */}
<div className="bg-surface-container-lowest p-8 rounded-2xl shadow-sm relative">
<span className="material-symbols-outlined text-primary/10 text-6xl absolute top-4 right-4">format_quote</span>
<p className="text-lg italic text-on-surface mb-6 relative z-10">&quot;Our recruiters are actually happy. The tool removes all the grunt work and lets them do what they do best: advocate for great people.&quot;</p>
<div className="flex items-center gap-4">
<img className="w-12 h-12 rounded-full object-cover" data-alt="Portrait of a smiling male recruiter wearing a smart casual blazer in a studio setting" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDpodmKHccSkTt1nRXnQyvz-chYb_bF90PkNTQ9LDXoQ2lVzv7e6ITdYZ6DsjXHJk_dIH5mBAzzi0LkcczNQAusdg3ec_p-MxLDS7Dp2gsuoGUBEjOfxHboWsCHf0ew1tKV3V_xUS3rZMzjk6R_NuzPuBH-7G2mLU532H1dIeVzGslBdroOGWVo0ZK7BQLrN5j1tTqm3asT_Se-AnC_Zbd6Z2VHk_wIL4MGwGKvk0wZCfnrQ3YuyLxLde_M5qg5WvY6amvl7iLJxbKI"/>
<div>
<p className="font-bold text-on-surface">Marcus Thompson</p>
<p className="text-sm text-on-surface-variant">Head of Recruitment, Global Flow</p>
</div>
</div>
</div>
</div>
</div>
</div>
</section>
{/* Final CTA */}
<section className="py-32 bg-surface relative overflow-hidden">
<div className="max-w-4xl mx-auto px-8 text-center relative z-10">
<h2 className="text-5xl font-headline font-extrabold text-on-surface mb-8">Ready to Build Your<br/>Dream Team?</h2>
<p className="text-xl text-on-surface-variant mb-12">Experience the future of recruitment intelligence today. Personalized demo available upon request.</p>
<div className="flex flex-col sm:flex-row justify-center gap-4">
<button className="bg-primary hover:bg-primary-dim text-on-primary px-10 py-5 rounded-md font-bold text-xl shadow-xl shadow-primary/20 transition-all transform hover:scale-105">Request Your Free Demo</button>
<button className="bg-surface-container-high text-on-surface px-10 py-5 rounded-md font-bold text-xl hover:bg-surface-container-highest transition-colors">Contact Sales</button>
</div>
</div>
{/* Decorative Graphics */}
<div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
<div className="absolute top-1/2 left-0 w-96 h-96 bg-primary rounded-full blur-[120px]"></div>
<div className="absolute bottom-0 right-0 w-96 h-96 bg-tertiary rounded-full blur-[120px]"></div>
</div>
</section>
</main>
{/* Footer */}
<footer className="bg-[#f4f6ff] dark:bg-slate-950 w-full border-t border-[#9eaec7]/15">
<div className="max-w-7xl mx-auto px-8 py-12 flex flex-col md:flex-row justify-between items-center gap-8">
<div className="flex flex-col gap-4">
<span className="font-manrope font-bold text-[#203044] text-lg">Cognitive Concierge AI</span>
<p className="font-inter text-sm text-[#4d5d73]">© 2024 Cognitive Concierge AI. All rights reserved.</p>
</div>
<div className="flex flex-wrap justify-center gap-8">
<a className="font-inter text-sm text-[#4d5d73] no-underline hover:text-[#4a40e0] transition-colors" href="#">Privacy Policy</a>
<a className="font-inter text-sm text-[#4d5d73] no-underline hover:text-[#4a40e0] transition-colors" href="#">Terms of Service</a>
<a className="font-inter text-sm text-[#4d5d73] no-underline hover:text-[#4a40e0] transition-colors" href="#">AI Ethics</a>
<a className="font-inter text-sm text-[#4d5d73] no-underline hover:text-[#4a40e0] transition-colors" href="#">Contact Us</a>
</div>
<div className="flex gap-4">
<span className="material-symbols-outlined text-[#4d5d73] cursor-pointer hover:text-primary transition-colors">language</span>
<span className="material-symbols-outlined text-[#4d5d73] cursor-pointer hover:text-primary transition-colors">share</span>
</div>
</div>
</footer>

    </div>
  );
}
