"use client";

import { FormEvent, MouseEvent, useEffect, useRef, useState } from "react";

type Direction = "next" | "prev";

type NavButtonProps = {
  direction: Direction;
  label: string;
  paper: number;
  scrollTo: string;
  onNavigate: (direction: Direction, paper: number, scrollTo: string) => void;
};

function NavButton({ direction, label, paper, scrollTo, onNavigate }: NavButtonProps) {
  return (
    <button
      className={"page-button " + direction}
      type="button"
      onClick={() => onNavigate(direction, paper, scrollTo)}
      aria-label={(direction === "next" ? "Sang " : "Về ") + label}
    >
      {direction === "prev" && <i className="bx bx-left-arrow-alt" aria-hidden="true" />}
      <span>{label}</span>
      {direction === "next" && <i className="bx bx-right-arrow-alt" aria-hidden="true" />}
    </button>
  );
}

export default function Home() {
  const [flippedCount, setFlippedCount] = useState(0);
  const [theme, setTheme] = useState<"midnight" | "violet">("midnight");
  const [toast, setToast] = useState("");
  const shellRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const timer = window.setTimeout(() => document.body.classList.add("is-ready"), 120);
    return () => window.clearTimeout(timer);
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };

  const isMobile = () => window.matchMedia("(max-width: 900px)").matches;

  const goToSection = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNavigate = (direction: Direction, paperIndex: number, mobileTarget: string) => {
    if (isMobile()) {
      goToSection(mobileTarget);
      return;
    }
    setFlippedCount((current) =>
      direction === "next"
        ? Math.max(current, paperIndex + 1)
        : Math.min(current, paperIndex),
    );
  };

  const openContact = () => {
    if (isMobile()) return goToSection("#contact");
    setFlippedCount(3);
  };

  const backToProfile = () => {
    if (isMobile()) return goToSection("#profile");
    setFlippedCount(0);
  };

  const handleTilt = (event: MouseEvent<HTMLElement>) => {
    if (isMobile() || !shellRef.current) return;
    const bounds = shellRef.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    shellRef.current.style.setProperty("--tilt-x", String(-y * 3.2) + "deg");
    shellRef.current.style.setProperty("--tilt-y", String(x * 4) + "deg");
    shellRef.current.style.setProperty("--mouse-x", String((x + 0.5) * 100) + "%");
    shellRef.current.style.setProperty("--mouse-y", String((y + 0.5) * 100) + "%");
  };

  const resetTilt = () => {
    shellRef.current?.style.setProperty("--tilt-x", "0deg");
    shellRef.current?.style.setProperty("--tilt-y", "0deg");
  };

  const sendMail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    const message = String(data.get("message") || "");
    const subject = encodeURIComponent("Lời nhắn từ portfolio của " + name);
    const body = encodeURIComponent(message + "\n\nNgười gửi: " + name + "\nEmail: " + email);
    showToast("Đang mở ứng dụng email của bạn");
    window.location.href = "mailto:hello@yourname.dev?subject=" + subject + "&body=" + body;
  };

  return (
    <>
      <a className="skip-link" href="#profile">Đi tới nội dung chính</a>

      <div className="ambient" aria-hidden="true">
        <span className="orb orb-one" />
        <span className="orb orb-two" />
        <span className="orb orb-three" />
        <span className="grid" />
        <span className="noise" />
      </div>

      <header className="site-header">
        <button className="brand" type="button" onClick={backToProfile} aria-label="Về hồ sơ">
          <span className="brand-mark">YN</span>
          <span className="brand-copy"><strong>yourname</strong><small>creative portfolio</small></span>
        </button>
        <div className="header-actions">
          <span className="availability"><i />Sẵn sàng cộng tác</span>
          <button
            className="icon-button"
            type="button"
            onClick={() => setTheme(theme === "midnight" ? "violet" : "midnight")}
            aria-label="Đổi bảng màu"
          >
            <i className={theme === "midnight" ? "bx bx-moon" : "bx bx-sun"} />
          </button>
        </div>
      </header>

      <main
        className="portfolio-shell"
        ref={shellRef}
        onMouseMove={handleTilt}
        onMouseLeave={resetTilt}
      >
        <div className="book">
          <section className="profile-page page-surface" id="profile">
            <div className="profile-topline">
              <span>PORTFOLIO / 2026</span><i className="bx bx-sparkles" aria-hidden="true" />
            </div>
            <div className="avatar-wrap" aria-hidden="true">
              <span className="avatar-orbit orbit-a" />
              <span className="avatar-orbit orbit-b" />
              <div className="avatar">YN</div>
              <span className="status-dot" />
            </div>
            <p className="eyebrow">Xin chào, mình là</p>
            <h1>Tên của bạn<span>.</span></h1>
            <p className="role"><span>Creative Developer</span><i aria-hidden="true" /></p>
            <p className="profile-description">
              Mình biến những ý tưởng nhỏ thành trải nghiệm số có cá tính — rõ ràng,
              hữu ích và đủ khác biệt để được nhớ đến.
            </p>
            <div className="profile-actions">
              <button className="button button-primary" type="button" onClick={openContact}>
                Liên hệ với mình <i className="bx bx-right-arrow-alt" />
              </button>
              <button className="button button-ghost" type="button" onClick={() => showToast("Thêm file CV vào thư mục public để bật nút tải")}>
                <i className="bx bx-download" /> CV
              </button>
            </div>
            <nav className="social-links" aria-label="Mạng xã hội">
              <a href="#projects" aria-label="GitHub"><i className="bx bxl-github" /></a>
              <a href="#contact" aria-label="LinkedIn"><i className="bx bxl-linkedin" /></a>
              <a href="#contact" aria-label="Facebook"><i className="bx bxl-facebook" /></a>
              <a href="#contact" aria-label="Instagram"><i className="bx bxl-instagram" /></a>
            </nav>
            <div className="mini-stats">
              <div><strong>02+</strong><span>Năm học hỏi</span></div>
              <div><strong>12</strong><span>Dự án cá nhân</span></div>
              <div><strong>100%</strong><span>Sự tò mò</span></div>
            </div>
            <p className="profile-hint"><i className="bx bx-mouse" /> Di chuột để cảm nhận chiều sâu</p>
          </section>

          <div className="book-pages" aria-live="polite">
            <article className={"paper " + (flippedCount > 0 ? "is-flipped" : "")} style={{ zIndex: flippedCount > 0 ? 1 : 6 }}>
              <section className="page front" id="experience">
                <div className="page-kicker"><span>01</span><span>Hành trình</span></div>
                <h2>Kinh nghiệm<span>.</span></h2>
                <p className="page-lead">Những cột mốc giúp mình trưởng thành qua từng sản phẩm.</p>
                <div className="timeline">
                  <article><time>2025 — nay</time><div><h3>Freelance Front-end</h3><p>Thiết kế landing page, portfolio và giao diện responsive.</p><span>UI · WEB · MOTION</span></div></article>
                  <article><time>2024 — 2025</time><div><h3>Personal Projects</h3><p>Xây sản phẩm nhỏ để luyện code và tư duy giải quyết vấn đề.</p><span>JAVASCRIPT · UX</span></div></article>
                  <article><time>2023 — 2024</time><div><h3>Bắt đầu hành trình</h3><p>Học HTML, CSS và khám phá niềm vui khi tạo ra thứ có thể dùng.</p></div></article>
                </div>
                <NavButton direction="next" label="Học vấn" paper={0} scrollTo="#education" onNavigate={handleNavigate} />
                <span className="page-number">01 / 06</span>
              </section>

              <section className="page back" id="education">
                <div className="page-kicker"><span>02</span><span>Nền tảng</span></div>
                <h2>Học vấn<span>.</span></h2>
                <p className="page-lead">Học ở trường, từ cộng đồng và bằng cách tự tay làm.</p>
                <div className="education-list">
                  <article className="education-card featured"><i className="bx bxs-graduation" /><div><time>2023 — 2027</time><h3>Chuyên ngành của bạn</h3><p>Tên trường / học viện · Thành phố</p></div></article>
                  <article className="education-card"><i className="bx bx-code-alt" /><div><time>Liên tục</time><h3>Self-learning</h3><p>Front-end, UI/UX, creative coding và tư duy sản phẩm.</p></div></article>
                </div>
                <blockquote>“Mình không cố biết mọi thứ. Mình luyện khả năng học bất cứ thứ gì cần thiết.”</blockquote>
                <NavButton direction="prev" label="Kinh nghiệm" paper={0} scrollTo="#experience" onNavigate={handleNavigate} />
                <NavButton direction="next" label="Dịch vụ" paper={1} scrollTo="#services" onNavigate={handleNavigate} />
                <span className="page-number">02 / 06</span>
              </section>
            </article>

            <article className={"paper " + (flippedCount > 1 ? "is-flipped" : "")} style={{ zIndex: flippedCount > 1 ? 2 : 5 }}>
              <section className="page front" id="services">
                <div className="page-kicker"><span>03</span><span>Mình có thể làm</span></div>
                <h2>Dịch vụ<span>.</span></h2>
                <p className="page-lead">Từ ý tưởng ban đầu tới giao diện chỉn chu và có thể sử dụng.</p>
                <div className="service-grid">
                  <article><i className="bx bx-layout" /><small>01</small><h3>Web Design</h3><p>Có cá tính, rõ thông tin và nhất quán.</p></article>
                  <article><i className="bx bx-code-curly" /><small>02</small><h3>Front-end</h3><p>Nhẹ, responsive và dễ bảo trì.</p></article>
                  <article><i className="bx bx-movie-play" /><small>03</small><h3>Web Motion</h3><p>Animation tinh tế và có mục đích.</p></article>
                  <article className="accent-card"><i className="bx bx-bulb" /><small>04</small><h3>Creative Ideas</h3><p>Đủ khác biệt để được nhớ đến.</p></article>
                </div>
                <NavButton direction="prev" label="Học vấn" paper={0} scrollTo="#education" onNavigate={handleNavigate} />
                <NavButton direction="next" label="Kỹ năng" paper={1} scrollTo="#skills" onNavigate={handleNavigate} />
                <span className="page-number">03 / 06</span>
              </section>

              <section className="page back" id="skills">
                <div className="page-kicker"><span>04</span><span>Bộ công cụ</span></div>
                <h2>Kỹ năng<span>.</span></h2>
                <p className="page-lead">Nền tảng vừa đủ vững để tiếp tục thử nghiệm điều mới.</p>
                <div className="skill-group">
                  <div className="skill-heading"><h3>Development</h3><span>CORE</span></div>
                  <div className="skill-icons">
                    <span><i className="bx bxl-html5" /><small>HTML</small></span>
                    <span><i className="bx bxl-css3" /><small>CSS</small></span>
                    <span><i className="bx bxl-javascript" /><small>JS</small></span>
                    <span><i className="bx bxl-git" /><small>Git</small></span>
                  </div>
                </div>
                <div className="skill-group">
                  <div className="skill-heading"><h3>Design & mindset</h3><span>GROWING</span></div>
                  <div className="meter-list">
                    <div><p><span>UI Design</span><strong>82%</strong></p><i style={{ "--level": "82%" } as React.CSSProperties} /></div>
                    <div><p><span>Responsive</span><strong>88%</strong></p><i style={{ "--level": "88%" } as React.CSSProperties} /></div>
                    <div><p><span>Creative Coding</span><strong>74%</strong></p><i style={{ "--level": "74%" } as React.CSSProperties} /></div>
                  </div>
                </div>
                <p className="learning-chip"><i className="bx bx-loader-circle" /> Đang học: React · Three.js · Product thinking</p>
                <NavButton direction="prev" label="Dịch vụ" paper={1} scrollTo="#services" onNavigate={handleNavigate} />
                <NavButton direction="next" label="Dự án" paper={2} scrollTo="#projects" onNavigate={handleNavigate} />
                <span className="page-number">04 / 06</span>
              </section>
            </article>

            <article className={"paper " + (flippedCount > 2 ? "is-flipped" : "")} style={{ zIndex: flippedCount > 2 ? 3 : 4 }}>
              <section className="page front" id="projects">
                <div className="page-kicker"><span>05</span><span>Tác phẩm chọn lọc</span></div>
                <h2>Dự án<span>.</span></h2>
                <p className="page-lead">Một vài sản phẩm thể hiện cách mình suy nghĩ và xây dựng.</p>
                <div className="project-list">
                  <a className="project-card project-one" href="#contact"><span className="project-visual"><i className="bx bx-cube-alt" /></span><span><small>WEB / INTERACTION</small><strong>Portfolio 3D</strong><em>HTML · CSS · JavaScript</em></span><i className="bx bx-up-arrow-alt" /></a>
                  <a className="project-card project-two" href="#contact"><span className="project-visual"><i className="bx bx-timer" /></span><span><small>PRODUCTIVITY / UI</small><strong>Focus Dashboard</strong><em>Design · Front-end</em></span><i className="bx bx-up-arrow-alt" /></a>
                  <a className="project-card project-three" href="#contact"><span className="project-visual"><i className="bx bx-cloud-lightning" /></span><span><small>API / EXPERIMENT</small><strong>Mini Weather</strong><em>JavaScript · REST API</em></span><i className="bx bx-up-arrow-alt" /></a>
                </div>
                <NavButton direction="prev" label="Kỹ năng" paper={1} scrollTo="#skills" onNavigate={handleNavigate} />
                <NavButton direction="next" label="Liên hệ" paper={2} scrollTo="#contact" onNavigate={handleNavigate} />
                <span className="page-number">05 / 06</span>
              </section>

              <section className="page back" id="contact">
                <div className="page-kicker"><span>06</span><span>Cùng tạo điều hay</span></div>
                <h2>Liên hệ<span>.</span></h2>
                <p className="page-lead">Có một ý tưởng, câu hỏi hoặc đơn giản là muốn chào nhau?</p>
                <a className="contact-card" href="mailto:hello@yourname.dev">
                  <i className="bx bx-envelope" /><span><small>EMAIL</small><strong>hello@yourname.dev</strong></span><i className="bx bx-up-arrow-alt" />
                </a>
                <form className="contact-form" onSubmit={sendMail}>
                  <div className="form-row">
                    <label><span>Tên của bạn</span><input name="name" type="text" placeholder="Nguyễn Văn A" required /></label>
                    <label><span>Email</span><input name="email" type="email" placeholder="ban@email.com" required /></label>
                  </div>
                  <label><span>Lời nhắn</span><textarea name="message" rows={3} placeholder="Mình muốn trao đổi về..." required /></label>
                  <button className="button button-primary submit-button" type="submit">Gửi lời nhắn <i className="bx bx-paper-plane" /></button>
                </form>
                <p className="response-time"><i className="bx bx-time-five" /> Thường phản hồi trong vòng 24 giờ</p>
                <NavButton direction="prev" label="Dự án" paper={2} scrollTo="#projects" onNavigate={handleNavigate} />
                <button className="back-profile" type="button" onClick={backToProfile}><i className="bx bx-home-alt-2" /> Về hồ sơ</button>
                <span className="page-number">06 / 06</span>
              </section>
            </article>
          </div>
          <span className="book-spine" aria-hidden="true" />
        </div>

        <p className="desktop-instruction">
          <span><i className="bx bx-mouse" /> Di chuột để nghiêng</span>
          <span><i className="bx bx-book-open" /> Nhấn mũi tên để lật trang</span>
        </p>
      </main>

      <div className={"toast " + (toast ? "is-visible" : "")} role="status" aria-live="polite">
        <i className="bx bx-check-circle" /><span>{toast}</span>
      </div>
    </>
  );
}
