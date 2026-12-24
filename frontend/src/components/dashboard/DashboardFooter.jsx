import React, { useEffect, useRef } from 'react';
import {
  Code2, Zap, Star, Sparkles, Cpu, Globe, Shield,
  Rocket, Terminal, Layers, GitBranch, Coffee, Award
} from 'lucide-react';
import './DashboardFooter.css';

/* ── tiny particle canvas ── */
const ParticleCanvas = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const W = canvas.width  = canvas.offsetWidth;
    const H = canvas.height = canvas.offsetHeight;
    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.6 + 0.1,
      color: ['#60a5fa','#a78bfa','#f472b6','#34d399','#fbbf24'][Math.floor(Math.random()*5)],
    }));
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
      });
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, []);
  return <canvas ref={canvasRef} className="df-particle-canvas" />;
};

const floatingIcons = [
  { icon: Code2,    label: 'Code',      color: '#60a5fa', delay: '0s'    },
  { icon: Cpu,      label: 'System',    color: '#a78bfa', delay: '0.3s'  },
  { icon: Globe,    label: 'Global',    color: '#34d399', delay: '0.6s'  },
  { icon: Rocket,   label: 'Launch',    color: '#f472b6', delay: '0.9s'  },
  { icon: Shield,   label: 'Secure',    color: '#fbbf24', delay: '1.2s'  },
  { icon: Terminal, label: 'Dev',       color: '#38bdf8', delay: '1.5s'  },
  { icon: Layers,   label: 'Stack',     color: '#fb923c', delay: '1.8s'  },
  { icon: GitBranch,label: 'Versioned', color: '#e879f9', delay: '2.1s'  },
];

const DashboardFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="df-root">
      {/* ambient particle field */}
      <ParticleCanvas />

      {/* animated aurora top bar */}
      <div className="df-aurora-bar" />

      {/* scanning line */}
      <div className="df-scan-line" />

      {/* ── MAIN CONTENT ── */}
      <div className="df-inner">

        {/* ── LEFT: branding & dev credit ── */}
        <div className="df-left">

          {/* logo orb */}
          <div className="df-logo-orb">
            <Sparkles size={20} className="df-logo-icon" />
            <div className="df-orb-ring df-orb-ring-1" />
            <div className="df-orb-ring df-orb-ring-2" />
            <div className="df-orb-ring df-orb-ring-3" />
          </div>

          <div className="df-text-col">
            {/* platform name */}
            <div className="df-platform-row">
              <span className="df-copy-prefix">©&nbsp;{currentYear}</span>
              <span className="df-platform-name">
                <span className="df-pname-char" style={{'--i':0}}>F</span>
                <span className="df-pname-char" style={{'--i':1}}>u</span>
                <span className="df-pname-char" style={{'--i':2}}>l</span>
                <span className="df-pname-char" style={{'--i':3}}>l</span>
                <span className="df-pname-char" style={{'--i':4}}>S</span>
                <span className="df-pname-char" style={{'--i':5}}>t</span>
                <span className="df-pname-char" style={{'--i':6}}>a</span>
                <span className="df-pname-char" style={{'--i':7}}>c</span>
                <span className="df-pname-char" style={{'--i':8}}>k</span>
                <span className="df-pname-char df-pname-gap" style={{'--i':9}}>&nbsp;</span>
                <span className="df-pname-char" style={{'--i':10}}>A</span>
                <span className="df-pname-char" style={{'--i':11}}>c</span>
                <span className="df-pname-char" style={{'--i':12}}>a</span>
                <span className="df-pname-char" style={{'--i':13}}>d</span>
                <span className="df-pname-char" style={{'--i':14}}>e</span>
                <span className="df-pname-char" style={{'--i':15}}>m</span>
                <span className="df-pname-char" style={{'--i':16}}>y</span>
              </span>
              <span className="df-rights-badge">All rights reserved</span>
            </div>

            {/* dev attribution */}
            <div className="df-dev-row">
              <Zap size={11} className="df-zap-icon" />
              <span className="df-dev-prefix">Architected &amp; Developed with</span>
              <span className="df-by">by</span>
              <span className="df-dev-name">
                <span className="df-dev-name-inner">Hassan Abdikadir</span>
                <span className="df-dev-name-glow">Hassan Abdikadir</span>
              </span>
              <span className="df-title-badge">
                <Coffee size={10} />
                FullStack Engineer
              </span>
            </div>
          </div>
        </div>

        {/* ── CENTER: floating tech icons ── */}
        <div className="df-icons-row">
          {floatingIcons.map(({ icon: Icon, label, color, delay }) => (
            <div
              key={label}
              className="df-float-icon"
              style={{ '--color': color, '--delay': delay }}
              title={label}
            >
              <Icon size={14} />
            </div>
          ))}
        </div>

        {/* ── RIGHT: status + version ── */}
        <div className="df-right">
          <div className="df-status-pill">
            <span className="df-pulse-dot">
              <span className="df-pulse-ring" />
            </span>
            <Globe size={11} />
            Live System
            <span className="df-edition-badge">
              <Star size={9} fill="currentColor" /> Hassan Edition
            </span>
          </div>

          <div className="df-ver-wrap">
            <div className="df-ver-tag">
              <Award size={11} className="df-ver-icon" />
              v2.5.0
            </div>
          </div>
        </div>

      </div>

      {/* bottom chromatic bar */}
      <div className="df-chroma-bar" />
    </footer>
  );
};

export default DashboardFooter;
