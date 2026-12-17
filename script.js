/**
 * Md Al-amin | n8n & AI Automation Expert Portfolio
 * Pure Vanilla JavaScript (ES Module, zero frameworks)
 *
 * Modules inside this file:
 * 1. Full-screen Live n8n Automation Workflow Canvas (Visual Simulation)
 * 2. Navigation & Mobile Drawer
 * 3. Profile Photo Fallback Guard
 * 4. Interactive Business Problems Explorer
 * 5. Automation Services Detail Modal
 * 6. Interactive Workflow Simulations (Demos A, B, C)
 * 7. AI Client Assistant Chatbot (Backend Gemini Proxy + Local Fallback)
 */

'use strict';

/* ==========================================================================
   1. Full-Screen Live Automation Background Canvas (Visual Simulation)
   ========================================================================== */

function initLiveWorkflowCanvas() {
  const canvas = document.getElementById('automation-bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const gridLayer = document.querySelector('.n8n-grid-layer');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 8 streamlined main milestone points along a tall scroll-linked workflow spine
  // plus 2 circular AI sub-nodes wired beneath AI Agent (mirrors the reference layout)
  const DESKTOP_POINTS = [
    { id: 'msg', label: 'Customer Message', sub: 'trigger', x: 0.16, y: 0.08, kind: 'trigger', color: '#fb923c' },
    { id: 'wa', label: 'WhatsApp Trigger', sub: 'webhook', x: 0.52, y: 0.16, kind: 'webhook', color: '#38bdf8' },
    { id: 'agent', label: 'AI Agent', sub: 'agent · hub', x: 0.28, y: 0.29, kind: 'hub', color: '#22d3ee' },
    { id: 'llm', label: 'OpenAI / Gemini', sub: 'Model', x: 0.19, y: 0.39, kind: 'sub', parent: 'agent', portFrac: 0.3, color: '#a855f7' },
    { id: 'mem', label: 'Session Memory', sub: 'Memory', x: 0.38, y: 0.39, kind: 'sub', parent: 'agent', portFrac: 0.7, color: '#38bdf8' },
    { id: 'intent', label: 'Intent Analysis', sub: 'router', x: 0.72, y: 0.34, kind: 'ai', color: '#60a5fa' },
    { id: 'crm', label: 'Sheets & CRM', sub: 'sync · row', x: 0.24, y: 0.56, kind: 'app', color: '#10b981' },
    { id: 'notify', label: 'Gmail & Telegram', sub: 'alert', x: 0.68, y: 0.67, kind: 'app', color: '#38bdf8' },
    { id: 'reply', label: 'Automated Reply', sub: 'send', x: 0.30, y: 0.80, kind: 'ai', color: '#22d3ee' },
    { id: 'done', label: 'Workflow Completed', sub: 'done', x: 0.72, y: 0.89, kind: 'done', color: '#10b981' },
  ];

  const MOBILE_POINTS = [
    { id: 'msg', label: 'Customer Message', sub: 'trigger', x: 0.24, y: 0.08, kind: 'trigger', color: '#fb923c' },
    { id: 'wa', label: 'WhatsApp Trigger', sub: 'webhook', x: 0.74, y: 0.16, kind: 'webhook', color: '#38bdf8' },
    { id: 'agent', label: 'AI Agent', sub: 'agent · hub', x: 0.50, y: 0.28, kind: 'hub', color: '#22d3ee' },
    { id: 'llm', label: 'OpenAI / Gemini', sub: 'Model', x: 0.30, y: 0.39, kind: 'sub', parent: 'agent', portFrac: 0.3, color: '#a855f7' },
    { id: 'mem', label: 'Session Memory', sub: 'Memory', x: 0.70, y: 0.39, kind: 'sub', parent: 'agent', portFrac: 0.7, color: '#38bdf8' },
    { id: 'intent', label: 'Intent Analysis', sub: 'router', x: 0.26, y: 0.52, kind: 'ai', color: '#60a5fa' },
    { id: 'crm', label: 'Sheets & CRM', sub: 'sync', x: 0.74, y: 0.62, kind: 'app', color: '#10b981' },
    { id: 'notify', label: 'Gmail & Telegram', sub: 'alert', x: 0.26, y: 0.73, kind: 'app', color: '#38bdf8' },
    { id: 'reply', label: 'Automated Reply', sub: 'send', x: 0.72, y: 0.82, kind: 'ai', color: '#22d3ee' },
    { id: 'done', label: 'Workflow Completed', sub: 'done', x: 0.50, y: 0.91, kind: 'done', color: '#10b981' },
  ];

  // Clean point-to-point spine connections + dashed sub-node connections under AI Agent
  const MAIN_EDGES = [
    ['msg', 'wa'],
    ['wa', 'agent'],
    ['agent', 'intent'],
    ['intent', 'crm'],
    ['crm', 'notify'],
    ['notify', 'reply'],
    ['reply', 'done'],
  ];

  const SUB_EDGES = [
    ['agent', 'llm'],
    ['agent', 'mem'],
  ];

  // Staggered main point-to-point signal waves traveling sequentially across the spine
  const SPINE_WAVES = [
    {
      color: '#22d3ee',
      glow: 'rgba(34, 211, 238, 0.55)',
      duration: 9200,
      offset: 0,
      path: ['msg', 'wa', 'agent', 'intent', 'crm', 'notify', 'reply', 'done'],
    },
    {
      color: '#10b981',
      glow: 'rgba(16, 185, 129, 0.55)',
      duration: 9200,
      offset: 4600,
      path: ['msg', 'wa', 'agent', 'intent', 'crm', 'notify', 'reply', 'done'],
    },
  ];

  let width = 0;
  let height = 0;
  let worldH = 2000;
  let dpr = 1;
  let cameraY = 0;
  let targetCameraY = 0;
  let rafId = null;
  let lastFrameTime = 0;

  function updateTargetCamera() {
    const docHeight = Math.max(height, document.documentElement.scrollHeight);
    const maxScroll = Math.max(1, docHeight - height);
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    targetCameraY = progress * Math.max(0, worldH - height);
    if (reducedMotion) {
      cameraY = targetCameraY;
      applyGridScroll();
    }
  }

  function applyGridScroll() {
    if (gridLayer) {
      const shift = -(cameraY % 112);
      gridLayer.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }
    canvas.dataset.cameraY = String(Math.round(cameraY));
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    worldH = Math.max(height * 2.2, 2000);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateTargetCamera();
  }

  function getNodes() {
    const isMobile = width < 768;
    const base = isMobile ? MOBILE_POINTS : DESKTOP_POINTS;
    const sqSize = isMobile ? 42 : 52;
    const hubW = isMobile ? 136 : 156;
    const hubH = isMobile ? 44 : 52;
    const circleSize = isMobile ? 34 : 40;

    return base.map((n) => {
      const w = n.kind === 'hub' ? hubW : n.kind === 'sub' ? circleSize : sqSize;
      const h = n.kind === 'hub' ? hubH : n.kind === 'sub' ? circleSize : sqSize;
      return {
        ...n,
        cx: n.x * width,
        cy: n.y * worldH - cameraY,
        w,
        h,
      };
    });
  }

  function drawRoundedRect(x, y, w, h, rLeft, rRight = rLeft) {
    ctx.beginPath();
    ctx.moveTo(x + rLeft, y);
    ctx.lineTo(x + w - rRight, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rRight);
    ctx.lineTo(x + w, y + h - rRight);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rRight, y + h);
    ctx.lineTo(x + rLeft, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rLeft);
    ctx.lineTo(x, y + rLeft);
    ctx.quadraticCurveTo(x, y, x + rLeft, y);
    ctx.closePath();
  }

  function getMainBezier(a, b) {
    if (b.cx >= a.cx + 24) {
      const startX = a.cx + a.w * 0.5;
      const startY = a.cy;
      const endX = b.cx - b.w * 0.5;
      const endY = b.cy;
      const dx = Math.max(46, (endX - startX) * 0.54);
      return { startX, startY, cp1x: startX + dx, cp1y: startY, cp2x: endX - dx, cp2y: endY, endX, endY };
    }

    // Gentle vertical drop-back curve down the spine when moving left-to-right or right-to-left
    const startX = a.cx;
    const startY = a.cy + a.h * 0.5;
    const endX = b.cx;
    const endY = b.cy - b.h * 0.5;
    const dy = Math.max(42, (endY - startY) * 0.52);
    return {
      startX,
      startY,
      cp1x: startX,
      cp1y: startY + dy,
      cp2x: endX,
      cp2y: endY - dy,
      endX,
      endY,
    };
  }

  function getSubBezier(hub, sub) {
    const startX = hub.cx - hub.w * 0.5 + hub.w * (sub.portFrac || 0.5);
    const startY = hub.cy + hub.h * 0.5;
    const endX = sub.cx;
    const endY = sub.cy - sub.h * 0.5;
    const dy = Math.max(24, (endY - startY) * 0.55);
    return { startX, startY, cp1x: startX, cp1y: startY + dy, cp2x: endX, cp2y: endY - dy, endX, endY };
  }

  function cubicAt(p0, p1, p2, p3, t) {
    const mt = 1 - t;
    return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
  }

  function renderFrame(timestamp) {
    if (!reducedMotion && !document.hidden && timestamp && timestamp - lastFrameTime < 33) {
      rafId = window.requestAnimationFrame(renderFrame);
      return;
    }
    const now = timestamp || 0;
    lastFrameTime = now;

    // Smooth camera pan linked to page scroll
    if (!reducedMotion) {
      cameraY += (targetCameraY - cameraY) * 0.24;
      if (Math.abs(targetCameraY - cameraY) < 0.3) cameraY = targetCameraY;
      applyGridScroll();
    }

    ctx.clearRect(0, 0, width, height);

    const nodes = getNodes();
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const activeNodeState = new Map();
    const activeEdges = new Map();
    const packets = [];
    let agentSubActive = false;

    if (!reducedMotion) {
      for (const wave of SPINE_WAVES) {
        const cycle = ((now + wave.offset) % wave.duration) / wave.duration;
        const segments = wave.path.length - 1;
        const scaled = cycle * segments;
        const segIdx = Math.min(segments - 1, Math.floor(scaled));
        const segT = scaled - segIdx;

        const fromId = wave.path[segIdx];
        const toId = wave.path[segIdx + 1];
        const fromNode = nodeMap.get(fromId);
        const toNode = nodeMap.get(toId);

        if (fromId === 'agent' || toId === 'agent') {
          agentSubActive = true;
        }

        if (fromNode && toNode) {
          activeEdges.set(`${fromId}->${toId}`, wave.color);
          activeNodeState.set(fromId, { status: 'done', color: wave.color });
          activeNodeState.set(toId, { status: segT > 0.62 ? 'executing' : 'incoming', color: wave.color });

          const bez = getMainBezier(fromNode, toNode);
          const trail = [];
          for (let i = 4; i >= 0; i--) {
            const tt = Math.max(0, segT - i * 0.032);
            trail.push({
              x: cubicAt(bez.startX, bez.cp1x, bez.cp2x, bez.endX, tt),
              y: cubicAt(bez.startY, bez.cp1y, bez.cp2y, bez.endY, tt),
              alpha: i === 0 ? 1 : (5 - i) * 0.14,
              radius: i === 0 ? 4.3 : 3.2 - i * 0.45,
            });
          }
          packets.push({ color: wave.color, glow: wave.glow, trail });
        }

        if (cycle > 0.86) {
          activeNodeState.set('done', { status: 'done', color: '#10b981' });
        }
      }
    }

    if (agentSubActive) {
      activeNodeState.set('llm', { status: 'executing', color: '#a855f7' });
      activeNodeState.set('mem', { status: 'executing', color: '#38bdf8' });
    }

    // 1. Subtle radial spotlight behind AI Agent hub
    const aiHub = nodeMap.get('agent');
    if (aiHub && aiHub.cy > -200 && aiHub.cy < height + 200) {
      const baseR = width < 768 ? 90 : 140;
      const glow = ctx.createRadialGradient(aiHub.cx, aiHub.cy, 8, aiHub.cx, aiHub.cy, baseR);
      glow.addColorStop(0, agentSubActive ? 'rgba(34, 211, 238, 0.16)' : 'rgba(34, 211, 238, 0.09)');
      glow.addColorStop(1, 'rgba(4, 7, 15, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(aiHub.cx, aiHub.cy, baseR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Draw solid bezier spine wires between main milestone points
    for (const [fromId, toId] of MAIN_EDGES) {
      const a = nodeMap.get(fromId);
      const b = nodeMap.get(toId);
      if (!a || !b) continue;
      if (Math.max(a.cy, b.cy) < -120 || Math.min(a.cy, b.cy) > height + 120) continue;

      const bez = getMainBezier(a, b);
      const activeColor = activeEdges.get(`${fromId}->${toId}`);

      ctx.beginPath();
      ctx.moveTo(bez.startX, bez.startY);
      ctx.bezierCurveTo(bez.cp1x, bez.cp1y, bez.cp2x, bez.cp2y, bez.endX, bez.endY);
      ctx.strokeStyle = activeColor ? `${activeColor}38` : 'rgba(59, 130, 246, 0.1)';
      ctx.lineWidth = activeColor ? 6 : 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(bez.startX, bez.startY);
      ctx.bezierCurveTo(bez.cp1x, bez.cp1y, bez.cp2x, bez.cp2y, bez.endX, bez.endY);
      ctx.strokeStyle = activeColor || 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = activeColor ? 2.1 : 1.35;
      ctx.stroke();
    }

    // 3. Draw dashed bezier lines from AI Agent hub to circular sub-nodes
    for (const [hubId, subId] of SUB_EDGES) {
      const hub = nodeMap.get(hubId);
      const sub = nodeMap.get(subId);
      if (!hub || !sub) continue;
      if (Math.max(hub.cy, sub.cy) < -120 || Math.min(hub.cy, sub.cy) > height + 120) continue;

      const bez = getSubBezier(hub, sub);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bez.startX, bez.startY);
      ctx.bezierCurveTo(bez.cp1x, bez.cp1y, bez.cp2x, bez.cp2y, bez.endX, bez.endY);
      ctx.setLineDash([5, 5]);
      if (!reducedMotion && agentSubActive) {
        ctx.lineDashOffset = -(now * 0.03);
      }
      ctx.strokeStyle = agentSubActive ? 'rgba(34, 211, 238, 0.65)' : 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = agentSubActive ? 1.7 : 1.25;
      ctx.stroke();
      ctx.restore();
    }

    // 4. Draw glowing point-to-point signal packets
    for (const pkt of packets) {
      const head = pkt.trail[pkt.trail.length - 1];
      if (head.y < -60 || head.y > height + 60) continue;

      const halo = ctx.createRadialGradient(head.x, head.y, 1, head.x, head.y, 20);
      halo.addColorStop(0, pkt.color);
      halo.addColorStop(0.45, pkt.glow);
      halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 20, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < pkt.trail.length; i++) {
        const pt = pkt.trail[i];
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = i === pkt.trail.length - 1 ? '#ffffff' : pkt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 5. Draw square, hub, and circular n8n background nodes with labels below
    for (const node of nodes) {
      if (node.cy < -110 || node.cy > height + 110) continue;

      const x = node.cx - node.w * 0.5;
      const y = node.cy - node.h * 0.5;
      const state = activeNodeState.get(node.id);
      const isActive = Boolean(state);
      const activeColor = state?.status === 'done' ? '#10b981' : state?.color || node.color;

      if (node.kind === 'sub') {
        // Circular AI Sub-Node
        ctx.fillStyle = isActive ? 'rgba(20, 32, 48, 0.9)' : 'rgba(18, 24, 34, 0.82)';
        ctx.beginPath();
        ctx.arc(node.cx, node.cy, node.w * 0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isActive ? activeColor : 'rgba(148, 163, 184, 0.34)';
        ctx.lineWidth = isActive ? 1.6 : 1.1;
        ctx.stroke();

        // Top connection port dot
        ctx.fillStyle = isActive ? activeColor : 'rgba(148, 163, 184, 0.55)';
        ctx.beginPath();
        ctx.arc(node.cx, y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Square or Hub n8n Tile
        ctx.fillStyle = 'rgba(2, 5, 12, 0.72)';
        drawRoundedRect(x + 2, y + 4, node.w, node.h, node.kind === 'trigger' ? 18 : 9, 9);
        ctx.fill();

        ctx.fillStyle = isActive ? 'rgba(22, 31, 46, 0.92)' : 'rgba(18, 24, 34, 0.84)';
        drawRoundedRect(x, y, node.w, node.h, node.kind === 'trigger' ? 18 : 9, 9);
        ctx.fill();

        ctx.strokeStyle = isActive ? activeColor : 'rgba(148, 163, 184, 0.36)';
        ctx.lineWidth = isActive ? 1.6 : 1.15;
        ctx.stroke();

        // Ports
        ctx.fillStyle = isActive ? activeColor : 'rgba(148, 163, 184, 0.55)';
        if (node.kind !== 'trigger') {
          ctx.beginPath();
          ctx.arc(x, node.cy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        if (node.kind !== 'done') {
          ctx.beginPath();
          ctx.arc(x + node.w, node.cy, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Red-orange lightning bolt beside trigger tile
        if (node.kind === 'trigger') {
          ctx.save();
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.moveTo(x - 7, y + 4);
          ctx.lineTo(x - 13, y + 11);
          ctx.lineTo(x - 9, y + 11);
          ctx.lineTo(x - 11, y + 17);
          ctx.lineTo(x - 5, y + 9);
          ctx.lineTo(x - 9, y + 9);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // Node glyph inside tile
      ctx.font = node.kind === 'hub' ? '600 11px "Plus Jakarta Sans", sans-serif' : '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isActive ? '#ffffff' : node.color;
      if (node.kind === 'hub') {
        ctx.fillText('AI Agent', node.cx, node.cy);
      } else {
        const iconGlyph =
          node.kind === 'trigger'
            ? '⚡'
            : node.kind === 'done'
              ? '✓'
              : node.kind === 'sub'
                ? '◎'
                : '◈';
        ctx.fillText(iconGlyph, node.cx, node.cy + 0.5);
      }

      // Title + sub-label cleanly beneath the tile (except Hub which displays title inside)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      if (node.kind !== 'hub') {
        ctx.font = width < 768 ? '600 9.5px "Plus Jakarta Sans", sans-serif' : '600 10.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = isActive ? '#f8fafc' : 'rgba(226, 232, 240, 0.8)';
        ctx.fillText(node.label, node.cx, y + node.h + 7);

        ctx.font = '500 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = state?.status === 'done' ? '#34d399' : isActive ? activeColor : 'rgba(148, 163, 184, 0.65)';
        ctx.fillText(state?.status === 'executing' ? 'executing' : node.sub, node.cx, y + node.h + 20);
      } else {
        ctx.font = '500 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = state?.status === 'executing' ? '#22d3ee' : 'rgba(148, 163, 184, 0.68)';
        ctx.fillText(state?.status === 'executing' ? 'reasoning...' : node.sub, node.cx, y + node.h + 7);
      }

      // Live spinning/check indicator at corner
      if (state?.status === 'executing') {
        const angle = (now / 150) % (Math.PI * 2);
        ctx.beginPath();
        ctx.arc(x + node.w - 3, y - 3, 4.5, angle, angle + Math.PI * 1.35);
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else if (state?.status === 'done') {
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(x + node.w - 3, y - 3, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    if (!reducedMotion && !document.hidden) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  resizeCanvas();
  renderFrame(0);

  window.addEventListener('scroll', updateTargetCamera, { passive: true });

  window.addEventListener('resize', () => {
    resizeCanvas();
    if (reducedMotion) renderFrame(0);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !reducedMotion && rafId === null) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  });
}

/* ==========================================================================
   2. Navigation & Mobile Drawer
   ========================================================================== */

function initNavigation() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav .nav-link'));

  if (toggleBtn && drawer) {
    const closeDrawer = () => {
      drawer.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', 'Open navigation menu');
    };

    toggleBtn.addEventListener('click', () => {
      const isOpen = !drawer.hidden;
      if (isOpen) {
        closeDrawer();
      } else {
        drawer.hidden = false;
        toggleBtn.setAttribute('aria-expanded', 'true');
        toggleBtn.setAttribute('aria-label', 'Close navigation menu');
      }
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) {
        closeDrawer();
        toggleBtn.focus();
      }
    });
  }

  // Highlight active section link on scroll
  const sections = ['home', 'about', 'services', 'workflow', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              const target = link.getAttribute('href')?.replace('#', '');
              const match = target === id || (id === 'services' && target === 'solutions');
              link.classList.toggle('is-active', Boolean(match));
            });
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
}

/* ==========================================================================
   3. Profile Photo Fallback Guard (Zero-Broken-Image Policy)
   ========================================================================== */

function initProfileImageGuard() {
  const img = document.getElementById('profile-photo-img');
  const fallback = document.getElementById('profile-fallback');
  if (!img || !fallback) return;

  let triedFallbackSrc = false;

  const handleError = () => {
    const fallbackSrc = img.getAttribute('data-fallback-src');
    if (!triedFallbackSrc && fallbackSrc && img.getAttribute('src') !== fallbackSrc) {
      triedFallbackSrc = true;
      img.src = fallbackSrc;
      return;
    }
    img.hidden = true;
    fallback.hidden = false;
  };

  img.addEventListener('error', handleError);
  if (img.complete && img.naturalWidth === 0) {
    handleError();
  }
}

/* ==========================================================================
   4. Interactive Business Problems Explorer
   ========================================================================== */

const PROBLEM_SOLUTIONS = {
  'slow-replies': {
    title: 'Instant AI & WhatsApp Reply System',
    text: 'Connect WhatsApp Business API and web chat to an n8n AI Agent that answers common questions immediately, qualifies intent, and hands complex conversations to your team.',
  },
  'missed-leads': {
    title: '24/7 Off-Hours Lead Capture Workflow',
    text: 'Automatically capture late-night inquiries from WhatsApp, forms, or social channels, log details into Google Sheets and your CRM, and trigger instant alerts.',
  },
  'manual-work': {
    title: 'Cross-App Data & Spreadsheet Automation',
    text: 'Eliminate manual copy-pasting by syncing forms, emails, spreadsheets, and CRM records automatically through n8n webhooks and APIs.',
  },
  'lost-followups': {
    title: 'Automated Multi-Step Follow-up Sequences',
    text: 'Schedule timely, personalized follow-up messages across WhatsApp and Gmail when leads go quiet, keeping your business top of mind.',
  },
  'manual-orders': {
    title: 'End-to-End E-commerce Order Workflow',
    text: 'Automate new order verification, instant customer confirmations, inventory sheet updates, and admin notifications with fewer human mistakes.',
  },
  'disorganized-data': {
    title: 'Centralized Customer Record Synchronization',
    text: 'Unify scattered conversations from WhatsApp, Gmail, Google Sheets, and your CRM into one clean, searchable customer pipeline.',
  },
};

function initProblemCards() {
  const cards = Array.from(document.querySelectorAll('.problem-card'));
  const titleEl = document.getElementById('resolution-title');
  const textEl = document.getElementById('resolution-text');
  if (cards.length === 0 || !titleEl || !textEl) return;

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const key = card.getAttribute('data-problem');
      const solution = key ? PROBLEM_SOLUTIONS[key] : null;
      if (!solution) return;

      cards.forEach((c) => {
        c.classList.remove('is-selected');
        c.setAttribute('aria-pressed', 'false');
      });

      card.classList.add('is-selected');
      card.setAttribute('aria-pressed', 'true');
      titleEl.textContent = solution.title;
      textEl.textContent = solution.text;
    });
  });
}

/* ==========================================================================
   5. Automation Services Detail Modal
   ========================================================================== */

const SERVICE_DETAILS = {
  'ai-customer-support': {
    title: 'AI Customer Support',
    desc: 'An intelligent AI assistant trained on your business knowledge base to answer customer questions, understand requests, and draft or send accurate automated responses.',
    benefit: 'Faster customer replies, consistent answers, and less repetitive support work for your staff.',
    flow: 'Customer Message → Webhook → AI Agent (OpenAI / Gemini) → Knowledge Lookup → Automated Reply → Human Escalation if Needed',
  },
  'whatsapp-automation': {
    title: 'WhatsApp Automation',
    desc: 'Automate incoming WhatsApp Business messages, FAQs, lead intake questions, and scheduled follow-ups seamlessly inside n8n.',
    benefit: 'Never leave incoming WhatsApp prospects waiting, even outside normal office hours.',
    flow: 'WhatsApp Trigger → Intent Check → FAQ Reply / Lead Form → Google Sheets & CRM → Team Notification',
  },
  'ai-lead-generation': {
    title: 'AI Lead Generation',
    desc: 'Capture inquiries from websites and messaging apps, enrich and qualify prospects using AI, organize them in your CRM, and notify sales immediately.',
    benefit: 'Your sales team focuses on qualified conversations instead of sorting raw messages.',
    flow: 'Website Form / Chat → Lead Captured → AI Qualification → Google Sheets + CRM → Telegram / Email Alert',
  },
  'automated-followup': {
    title: 'Automated Follow-up',
    desc: 'Send timely follow-up messages across WhatsApp or Gmail when prospects inquire, request quotes, or pause mid-conversation.',
    benefit: 'Keep warm leads engaged reliably without relying on manual calendar reminders.',
    flow: 'CRM Stage Trigger → Wait Timer → AI Personalized Check-in → WhatsApp / Gmail Follow-up → Status Update',
  },
  'ecommerce-automation': {
    title: 'E-commerce Automation',
    desc: 'Automate order verification, customer confirmation messages, inventory tracking updates, and instant admin notifications.',
    benefit: 'Speed up order handling while reducing manual errors and customer status inquiries.',
    flow: 'New Order Webhook → Order Verification → Customer Confirmation → Inventory Update → Admin Alert',
  },
  'ai-email-automation': {
    title: 'AI Email Automation',
    desc: 'Automatically classify incoming emails by urgency and topic, extract key customer details, prepare draft replies, and route requests.',
    benefit: 'Spend less time triaging cluttered inboxes and respond to priority clients faster.',
    flow: 'Gmail Trigger → AI Classification → Extract Key Data → Draft Response / Auto-Reply → CRM Sync',
  },
  'appointment-automation': {
    title: 'Appointment Automation',
    desc: 'Streamline booking requests, instant calendar confirmations, pre-meeting reminders, and reschedule notifications.',
    benefit: 'Reduce scheduling back-and-forth and minimize missed appointments.',
    flow: 'Booking Request → Availability Check → Confirmation Message → Calendar Event → Automated Reminder',
  },
  'business-workflow-automation': {
    title: 'Business Workflow Automation',
    desc: 'Connect your spreadsheets, CRMs, email, chat apps, and internal tools into unified n8n pipelines tailored to your operations.',
    benefit: 'Save valuable working hours every week and keep business data consistent across platforms.',
    flow: 'App Trigger / Webhook → Data Transformation → Multi-App Sync (Sheets, CRM, Slack/Telegram) → Audit Log',
  },
};

function initServiceModal() {
  const modal = document.getElementById('service-modal');
  const titleEl = document.getElementById('modal-service-title');
  const descEl = document.getElementById('modal-service-desc');
  const benefitEl = document.getElementById('modal-service-benefit');
  const flowEl = document.getElementById('modal-service-flow');
  const closeBtn = document.getElementById('modal-close-btn');
  const demoCta = document.getElementById('modal-demo-cta');
  const hireCta = document.getElementById('modal-hire-cta');

  if (!modal || !titleEl || !descEl || !benefitEl || !flowEl || !closeBtn) return;

  let lastTrigger = null;

  const closeModal = () => {
    modal.hidden = true;
    if (lastTrigger instanceof HTMLElement) {
      lastTrigger.focus();
    }
  };

  document.querySelectorAll('.service-learn-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-service-id');
      const details = id ? SERVICE_DETAILS[id] : null;
      if (!details) return;

      lastTrigger = btn;
      titleEl.textContent = details.title;
      descEl.textContent = details.desc;
      benefitEl.textContent = details.benefit;
      flowEl.textContent = details.flow;
      modal.hidden = false;
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener('click', closeModal);
  demoCta?.addEventListener('click', closeModal);
  hireCta?.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

/* ==========================================================================
   6. Interactive Automation Workflow Demos (Demos A, B, C)
   ========================================================================== */

const DEMO_LOGS = {
  'demo-a': [
    'Simulated event: Customer sends "Hi, do you automate WhatsApp support?"',
    'Simulated trigger: WhatsApp Business webhook received by n8n.',
    'Simulated AI step: AI Agent loads business FAQ context.',
    'Simulated analysis: Intent classified as "Service Inquiry - WhatsApp Support".',
    'Simulated generation: AI drafts a clear, helpful response.',
    'Simulated delivery: Customer receives reply. Simulation completed.',
  ],
  'demo-b': [
    'Simulated event: Visitor submits website inquiry form.',
    'Simulated capture: Lead name, business type, and contact parsed.',
    'Simulated AI step: AI qualifies inquiry priority and automation needs.',
    'Simulated sync: Lead row appended to Google Sheets.',
    'Simulated sync: Contact and deal stage created in CRM.',
    'Simulated alert: Sales team notified. Simulation completed.',
  ],
  'demo-c': [
    'Simulated event: New e-commerce order #1048 received.',
    'Simulated check: Order items, address, and payment status verified.',
    'Simulated message: Customer receives instant order confirmation.',
    'Simulated sync: Product stock quantities updated in inventory sheet.',
    'Simulated alert: Store admin notified of new order to fulfill.',
    'Simulated completion: All order automation steps completed.',
  ],
};

function buildN8nWirePath(
  x1,
  y1,
  x2,
  y2,
  canvasWidth,
  gutterY = null,
  clearRightX = null
) {
  if (x2 > x1 + 14) {
    const bend = Math.max(28, Math.min(72, (x2 - x1) * 0.54));
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + bend).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - bend).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  // Multi-row wrap (tablet / mobile): drop cleanly outside captions, travel through empty inter-row gutter, enter next row from left
  const turnX = Math.min(
    canvasWidth - 8,
    Math.max(x1 + 22, clearRightX !== null ? clearRightX : x1 + 26)
  );
  const entryX = Math.max(8, x2 - 20);
  const midY = gutterY !== null && gutterY > y1 + 18 && gutterY < y2 - 14 ? gutterY : (y1 + y2) / 2;

  const r1 = Math.max(6, Math.min(12, (turnX - x1) * 0.5, (midY - y1) * 0.45));
  const r2 = Math.max(6, Math.min(12, (x2 - entryX) * 0.5, (y2 - midY) * 0.45));

  return [
    `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    `L ${(turnX - r1).toFixed(1)} ${y1.toFixed(1)}`,
    `Q ${turnX.toFixed(1)} ${y1.toFixed(1)}, ${turnX.toFixed(1)} ${(y1 + r1).toFixed(1)}`,
    `L ${turnX.toFixed(1)} ${(midY - r1).toFixed(1)}`,
    `Q ${turnX.toFixed(1)} ${midY.toFixed(1)}, ${(turnX - r1).toFixed(1)} ${midY.toFixed(1)}`,
    `L ${(entryX + r2).toFixed(1)} ${midY.toFixed(1)}`,
    `Q ${entryX.toFixed(1)} ${midY.toFixed(1)}, ${entryX.toFixed(1)} ${(midY + r2).toFixed(1)}`,
    `L ${entryX.toFixed(1)} ${(y2 - r2).toFixed(1)}`,
    `Q ${entryX.toFixed(1)} ${y2.toFixed(1)}, ${(entryX + r2).toFixed(1)} ${y2.toFixed(1)}`,
    `L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
  ].join(' ');
}

function initWorkflowDemos() {
  const panels = Array.from(document.querySelectorAll('.demo-panel'));
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  panels.forEach((panel) => {
    const demoId = panel.getAttribute('data-demo-id') || 'demo-a';
    const logs = DEMO_LOGS[demoId] || DEMO_LOGS['demo-a'];
    const runBtn = panel.querySelector('[data-action="run"]');
    const replayBtn = panel.querySelector('[data-action="replay"]');
    const statusEl = panel.querySelector('[data-role="status"]');
    const canvasStateEl = panel.querySelector('[data-role="canvas-state"]');
    const progressTrack = panel.querySelector('[role="progressbar"]');
    const progressFill = panel.querySelector('[data-role="progress-fill"]');
    const progressLabel = panel.querySelector('[data-role="progress-label"]');
    const logEl = panel.querySelector('[data-role="log"]');
    const viewportEl = panel.querySelector('[data-role="canvas-viewport"]');
    const wiresSvg = panel.querySelector('[data-role="wires-svg"]');
    const nodes = Array.from(panel.querySelectorAll('.flow-node'));
    const hubNode = panel.querySelector('.n8n-hub-node');
    const subRowEl = panel.querySelector('[data-role="subnodes-row"]');
    const subPorts = hubNode ? Array.from(hubNode.querySelectorAll('[data-sub-port]')) : [];
    const subNodes = Array.from(panel.querySelectorAll('.n8n-circle-node[data-sub-node]'));

    let timerIds = [];
    let rafIds = [];
    let isRunning = false;
    let isInView = false;
    let userPaused = false;
    let loopCount = 0;
    let wireRecords = [];
    let subWireRecords = [];
    let wireStates = new Array(Math.max(0, nodes.length - 1)).fill('idle');
    let subWireStates = new Array(Math.min(subPorts.length, subNodes.length)).fill('idle');
    let lastVpWidth = 0;
    let lastVpHeight = 0;

    const createSvgEl = (tag, attrs = {}) => {
      const el = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      return el;
    };

    const layoutWires = (force = false) => {
      if (!viewportEl || !wiresSvg || nodes.length < 2) return;

      const vpRect = viewportEl.getBoundingClientRect();
      const width = Math.max(1, Math.round(vpRect.width));
      const height = Math.max(1, Math.round(vpRect.height));
      if (!force && width === lastVpWidth && height === lastVpHeight && wireRecords.length > 0) {
        return;
      }
      lastVpWidth = width;
      lastVpHeight = height;

      wiresSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      wiresSvg.innerHTML = '';
      wireRecords = [];
      subWireRecords = [];

      const subRowRect = subRowEl ? subRowEl.getBoundingClientRect() : null;

      // 1. Main sequential solid bezier wires (0..4)
      for (let i = 0; i < nodes.length - 1; i++) {
        const fromPort = nodes[i].querySelector('.n8n-port-out') || nodes[i];
        const toPort = nodes[i + 1].querySelector('.n8n-port-in') || nodes[i + 1];
        const fromRect = fromPort.getBoundingClientRect();
        const toRect = toPort.getBoundingClientRect();

        const x1 = fromRect.left + fromRect.width / 2 - vpRect.left;
        const y1 = fromRect.top + fromRect.height / 2 - vpRect.top;
        const x2 = toRect.left + toRect.width / 2 - vpRect.left;
        const y2 = toRect.top + toRect.height / 2 - vpRect.top;

        const isFromHub = nodes[i].classList.contains('n8n-hub-node');
        const fromBoxRect = nodes[i].getBoundingClientRect();
        const toBoxRect = nodes[i + 1].getBoundingClientRect();
        const fromCaption = nodes[i].querySelector('.n8n-caption');
        const fromCaptionRight = fromCaption
          ? fromCaption.getBoundingClientRect().right - vpRect.left
          : fromBoxRect.right - vpRect.left;

        let gutterY = null;
        let clearRightX = fromCaptionRight + 8;
        if (x2 <= x1 + 14) {
          const blockerBottom =
            (isFromHub && subRowRect
              ? Math.max(fromBoxRect.bottom, subRowRect.bottom)
              : fromBoxRect.bottom) - vpRect.top;
          const targetTop = toBoxRect.top - vpRect.top;
          gutterY = (blockerBottom + targetTop) / 2;

          if (isFromHub && subRowRect) {
            clearRightX = Math.max(clearRightX, subRowRect.right - vpRect.left + 10);
          }
        }

        const d = buildN8nWirePath(x1, y1, x2, y2, width, gutterY, clearRightX);

        const group = createSvgEl('g', { class: 'n8n-wire-group' });
        if (wireStates[i] === 'transmitting') group.classList.add('is-transmitting');
        if (wireStates[i] === 'passed') group.classList.add('is-passed');

        const basePath = createSvgEl('path', { class: 'n8n-wire-base', d });
        const haloPath = createSvgEl('path', { class: 'n8n-wire-halo', d });
        const flowPath = createSvgEl('path', { class: 'n8n-wire-flow', d });

        const arrowX = x2 - 7;
        const arrowPoints = `${arrowX - 5.5},${y2 - 3.2} ${arrowX},${y2} ${arrowX - 5.5},${y2 + 3.2}`;
        const arrow = createSvgEl('polygon', {
          class: 'n8n-wire-arrow',
          points: arrowPoints,
        });

        group.appendChild(basePath);
        group.appendChild(haloPath);
        group.appendChild(flowPath);
        group.appendChild(arrow);

        let midX = (x1 + x2) / 2;
        let midY = (y1 + y2) / 2;
        let totalLen = 0;
        try {
          totalLen = basePath.getTotalLength();
          if (totalLen > 0) {
            const pt = basePath.getPointAtLength(totalLen * 0.5);
            midX = pt.x;
            midY = pt.y;
          }
        } catch {
          totalLen = Math.hypot(x2 - x1, y2 - y1);
        }

        const badge = createSvgEl('g', {
          class: 'n8n-wire-badge',
          transform: `translate(${midX.toFixed(1)}, ${midY.toFixed(1)})`,
        });
        const badgeBg = createSvgEl('rect', {
          class: 'n8n-wire-badge-bg',
          x: -21,
          y: -8.5,
          width: 42,
          height: 17,
          rx: 4,
        });
        const badgeText = createSvgEl('text', {
          class: 'n8n-wire-badge-text',
          x: 0,
          y: 0.5,
        });
        badgeText.textContent = '1 item';
        badge.appendChild(badgeBg);
        badge.appendChild(badgeText);

        const packet = createSvgEl('g', {
          class: 'n8n-wire-packet',
          transform: `translate(${x1.toFixed(1)}, ${y1.toFixed(1)})`,
        });
        const packetRing = createSvgEl('circle', {
          class: 'n8n-packet-ring',
          cx: 0,
          cy: 0,
          r: 6,
        });
        const packetCore = createSvgEl('circle', {
          class: 'n8n-packet-core',
          cx: 0,
          cy: 0,
          r: 3,
        });
        packet.appendChild(packetRing);
        packet.appendChild(packetCore);

        group.appendChild(badge);
        group.appendChild(packet);
        wiresSvg.appendChild(group);

        wireRecords.push({ group, flowPath, packet, totalLen, x1, y1, x2, y2 });
      }

      // 2. Dashed bezier sub-wires connecting Hub bottom ports to circular sub-nodes
      const subCount = Math.min(subPorts.length, subNodes.length);
      for (let k = 0; k < subCount; k++) {
        const subPort = subPorts[k];
        const subTarget = subNodes[k].querySelector('.n8n-circle-port') || subNodes[k];
        const pRect = subPort.getBoundingClientRect();
        const tRect = subTarget.getBoundingClientRect();

        const x1 = pRect.left + pRect.width / 2 - vpRect.left;
        const y1 = pRect.top + pRect.height / 2 - vpRect.top;
        const x2 = tRect.left + tRect.width / 2 - vpRect.left;
        const y2 = tRect.top + tRect.height / 2 - vpRect.top;

        const dy = Math.max(22, (y2 - y1) * 0.55);
        const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

        const subGroup = createSvgEl('g', { class: 'n8n-subwire-group' });
        if (subWireStates[k] === 'transmitting') subGroup.classList.add('is-transmitting');
        if (subWireStates[k] === 'passed') subGroup.classList.add('is-passed');

        const basePath = createSvgEl('path', { class: 'n8n-subwire-base', d });
        const flowPath = createSvgEl('path', { class: 'n8n-subwire-flow', d });
        const packet = createSvgEl('circle', {
          class: 'n8n-subwire-packet',
          cx: x1.toFixed(1),
          cy: y1.toFixed(1),
          r: 3.4,
          fill: '#67e8f9',
        });

        let totalLen = 0;
        try {
          totalLen = basePath.getTotalLength();
        } catch {
          totalLen = Math.hypot(x2 - x1, y2 - y1);
        }

        subGroup.appendChild(basePath);
        subGroup.appendChild(flowPath);
        subGroup.appendChild(packet);
        wiresSvg.appendChild(subGroup);

        subWireRecords.push({ group: subGroup, flowPath, packet, totalLen, x1, y1, x2, y2 });
      }
    };

    const setWireState = (index, state) => {
      if (index < 0 || index >= wireStates.length) return;
      wireStates[index] = state;
      const rec = wireRecords[index];
      if (!rec) return;
      rec.group.classList.remove('is-transmitting', 'is-passed');
      if (state === 'transmitting') rec.group.classList.add('is-transmitting');
      if (state === 'passed') rec.group.classList.add('is-passed');
    };

    const setSubWireState = (index, state) => {
      if (index < 0 || index >= subWireStates.length) return;
      subWireStates[index] = state;
      const rec = subWireRecords[index];
      if (!rec) return;
      rec.group.classList.remove('is-transmitting', 'is-passed');
      if (state === 'transmitting') rec.group.classList.add('is-transmitting');
      if (state === 'passed') rec.group.classList.add('is-passed');
    };

    const animateSubNodesDuringHubStep = (durationMs) => {
      if (subNodes.length === 0) return;

      subNodes.forEach((sn, k) => {
        sn.classList.remove('is-done');
        sn.classList.add('is-active');
        setSubWireState(k, 'transmitting');
      });

      if (reducedMotionQuery.matches) {
        const t = window.setTimeout(() => {
          subNodes.forEach((sn, k) => {
            sn.classList.remove('is-active');
            sn.classList.add('is-done');
            setSubWireState(k, 'passed');
          });
        }, 60);
        timerIds.push(t);
        return;
      }

      const startTs = performance.now();
      const animDur = Math.max(200, durationMs - 60);
      const stepSub = (now) => {
        const progress = Math.min(1, (now - startTs) / animDur);
        subWireRecords.forEach((rec) => {
          if (!rec.packet || !rec.flowPath) return;
          try {
            const pt = rec.flowPath.getPointAtLength(progress * rec.totalLen);
            rec.packet.setAttribute('cx', pt.x.toFixed(1));
            rec.packet.setAttribute('cy', pt.y.toFixed(1));
          } catch {
            rec.packet.setAttribute('cx', (rec.x1 + (rec.x2 - rec.x1) * progress).toFixed(1));
            rec.packet.setAttribute('cy', (rec.y1 + (rec.y2 - rec.y1) * progress).toFixed(1));
          }
        });

        if (progress < 1) {
          const rafId = window.requestAnimationFrame(stepSub);
          rafIds.push(rafId);
        } else {
          subNodes.forEach((sn, k) => {
            sn.classList.remove('is-active');
            sn.classList.add('is-done');
            setSubWireState(k, 'passed');
          });
        }
      };

      const rafId = window.requestAnimationFrame(stepSub);
      rafIds.push(rafId);
    };

    const animateWirePacket = (wireIndex, durationMs, onArrive) => {
      const rec = wireRecords[wireIndex];
      setWireState(wireIndex, 'transmitting');

      if (!rec || reducedMotionQuery.matches || rec.totalLen <= 0) {
        const doneTimer = window.setTimeout(() => {
          setWireState(wireIndex, 'passed');
          onArrive();
        }, reducedMotionQuery.matches ? 40 : durationMs);
        timerIds.push(doneTimer);
        return;
      }

      const startTs = performance.now();
      const stepFrame = (now) => {
        const elapsed = now - startTs;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 2);

        const currentRec = wireRecords[wireIndex];
        if (currentRec && currentRec.packet && currentRec.flowPath) {
          try {
            const pt = currentRec.flowPath.getPointAtLength(eased * currentRec.totalLen);
            currentRec.packet.setAttribute(
              'transform',
              `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`
            );
          } catch {
            const px = currentRec.x1 + (currentRec.x2 - currentRec.x1) * eased;
            const py = currentRec.y1 + (currentRec.y2 - currentRec.y1) * eased;
            currentRec.packet.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)})`);
          }
        }

        if (progress < 1) {
          const rafId = window.requestAnimationFrame(stepFrame);
          rafIds.push(rafId);
        } else {
          setWireState(wireIndex, 'passed');
          onArrive();
        }
      };

      const rafId = window.requestAnimationFrame(stepFrame);
      rafIds.push(rafId);
    };

    const clearAnimations = () => {
      timerIds.forEach((id) => window.clearTimeout(id));
      timerIds = [];
      rafIds.forEach((id) => window.cancelAnimationFrame(id));
      rafIds = [];
    };

    const updateToggleButton = () => {
      if (!runBtn) return;
      runBtn.textContent = userPaused ? 'Resume' : 'Pause';
      runBtn.setAttribute('aria-pressed', String(userPaused));
    };

    const resetVisualState = () => {
      panel.classList.remove('is-running', 'is-completed', 'is-paused');
      if (progressFill) progressFill.style.width = '0%';
      if (progressTrack) progressTrack.setAttribute('aria-valuenow', '0');
      if (progressLabel) progressLabel.textContent = `0 / ${nodes.length} steps · 0%`;

      nodes.forEach((node) => {
        node.classList.remove('is-active', 'is-done');
        const stateBadge = node.querySelector('[data-role="node-state"]');
        if (stateBadge) stateBadge.textContent = 'Idle';
      });

      subNodes.forEach((sn, k) => {
        sn.classList.remove('is-active', 'is-done');
        setSubWireState(k, 'idle');
      });

      for (let i = 0; i < wireStates.length; i++) {
        setWireState(i, 'idle');
      }
    };

    const pauseForOutOfView = () => {
      clearAnimations();
      isRunning = false;
      resetVisualState();
      panel.classList.add('is-paused');
      if (statusEl) statusEl.textContent = 'Paused (Off-screen)';
      if (canvasStateEl) canvasStateEl.textContent = 'Paused · Scroll into view';
      if (logEl) logEl.textContent = 'Workflow paused while off-screen — scroll back into view to resume automatically.';
    };

    const pauseByUser = () => {
      userPaused = true;
      clearAnimations();
      isRunning = false;
      panel.classList.remove('is-running', 'is-completed');
      panel.classList.add('is-paused');
      updateToggleButton();
      if (statusEl) statusEl.textContent = 'Paused by user';
      if (canvasStateEl) canvasStateEl.textContent = 'Canvas Paused';
      if (logEl) logEl.textContent = 'Simulation paused. Click "Resume" or "Replay" to continue auto-looping.';
    };

    const runStep = (index) => {
      if (!isInView || userPaused || document.hidden) return;
      const node = nodes[index];
      if (!node) return;

      node.classList.add('is-active');
      const curState = node.querySelector('[data-role="node-state"]');
      if (curState) curState.textContent = 'Executing...';
      if (canvasStateEl) {
        canvasStateEl.textContent = `Executing Step ${index + 1} of ${nodes.length}`;
      }

      const pct = Math.round(((index + 1) / nodes.length) * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(pct));
      if (progressLabel) {
        progressLabel.textContent = `${index + 1} / ${nodes.length} steps · ${pct}%`;
      }
      if (logEl && logs[index]) {
        logEl.textContent = logs[index];
      }

      const nodeDuration = reducedMotionQuery.matches ? 180 : node.classList.contains('n8n-hub-node') ? 540 : 400;
      const wireDuration = reducedMotionQuery.matches ? 70 : 320;

      if (node.classList.contains('n8n-hub-node')) {
        animateSubNodesDuringHubStep(nodeDuration);
      }

      const finishNodeTimer = window.setTimeout(() => {
        if (!isInView || userPaused || document.hidden) return;
        node.classList.remove('is-active');
        node.classList.add('is-done');
        if (node.classList.contains('n8n-hub-node')) {
          subNodes.forEach((sn, k) => {
            sn.classList.remove('is-active');
            sn.classList.add('is-done');
            setSubWireState(k, 'passed');
          });
        }

        const doneState = node.querySelector('[data-role="node-state"]');
        if (doneState) {
          doneState.textContent = index === nodes.length - 1 ? '✓ Completed' : '✓ 1 item';
        }

        if (index < nodes.length - 1) {
          animateWirePacket(index, wireDuration, () => {
            if (!isInView || userPaused || document.hidden) return;
            runStep(index + 1);
          });
        } else {
          loopCount += 1;
          panel.classList.remove('is-running');
          panel.classList.add('is-completed');
          if (statusEl) statusEl.textContent = `Completed · Cycle #${loopCount} (Looping)`;
          if (canvasStateEl) canvasStateEl.textContent = 'Execution Succeeded · Looping';

          const holdMs = reducedMotionQuery.matches ? 1500 : 1050;
          const nextCycleTimer = window.setTimeout(() => {
            if (isInView && !userPaused && !document.hidden) {
              startDemo(true);
            } else {
              isRunning = false;
            }
          }, holdMs);
          timerIds.push(nextCycleTimer);
        }
      }, nodeDuration);

      timerIds.push(finishNodeTimer);
    };

    const startDemo = (isAutoLoop = false) => {
      clearAnimations();
      resetVisualState();
      layoutWires();
      isRunning = true;
      panel.classList.add('is-running');
      updateToggleButton();
      if (statusEl) {
        statusEl.textContent = loopCount > 0 ? `Auto-looping · Cycle #${loopCount + 1}` : 'Auto-looping (Live)';
      }
      if (canvasStateEl) {
        canvasStateEl.textContent = isAutoLoop ? 'Starting Next Cycle...' : 'Triggering Workflow...';
      }

      const startTimer = window.setTimeout(() => {
        if (!isInView || userPaused || document.hidden) {
          isRunning = false;
          return;
        }
        runStep(0);
      }, 60);
      timerIds.push(startTimer);
    };

    const computeInViewport = () => {
      const rect = panel.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      return rect.height > 0 && rect.bottom > 12 && rect.top < vh - 12;
    };

    const syncVisibility = (visible) => {
      const activeVisible = Boolean(visible) && !document.hidden;
      if (activeVisible === isInView) {
        if (activeVisible && !isRunning && !userPaused) {
          startDemo(false);
        }
        return;
      }
      isInView = activeVisible;
      if (isInView) {
        if (!userPaused && !isRunning) {
          startDemo(false);
        }
      } else {
        pauseForOutOfView();
      }
    };

    runBtn?.addEventListener('click', () => {
      if (userPaused) {
        userPaused = false;
        updateToggleButton();
        isInView = computeInViewport();
        if (isInView) {
          startDemo(false);
        }
      } else {
        pauseByUser();
      }
    });

    replayBtn?.addEventListener('click', () => {
      userPaused = false;
      updateToggleButton();
      isInView = computeInViewport();
      if (isInView) {
        startDemo(false);
      }
    });

    layoutWires(true);
    updateToggleButton();

    if ('IntersectionObserver' in window) {
      const panelObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.target === panel) {
              syncVisibility(entry.isIntersecting);
            }
          });
        },
        { threshold: 0.03 }
      );
      panelObserver.observe(panel);
    } else {
      window.addEventListener('scroll', () => syncVisibility(computeInViewport()), { passive: true });
    }

    document.addEventListener('visibilitychange', () => {
      syncVisibility(computeInViewport());
    });

    // Trigger immediately if already visible on initial load
    window.requestAnimationFrame(() => {
      syncVisibility(computeInViewport());
    });

    if (typeof ResizeObserver === 'function' && viewportEl) {
      const ro = new ResizeObserver(() => layoutWires(false));
      ro.observe(viewportEl);
    } else {
      window.addEventListener('resize', () => layoutWires(false));
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => layoutWires(true)).catch(() => {});
    }
  });
}

/* ==========================================================================
   7. AI Client Assistant Chatbot (Gemini Backend Proxy + Local Fallback)
   ========================================================================== */

function getLocalFallbackResponse(message) {
  const q = message.toLowerCase();
  const contact =
    'You can reach Md Al-amin directly on WhatsApp (+8801743048258), Phone (+8801743048259), or Email (alamin201282@gmail.com).';

  if (/(price|pricing|cost|quote|budget|rate|charge|fee|how much)/.test(q)) {
    return `Automation pricing depends on the apps you want to connect, workflow complexity, and whether AI agents or custom API integrations are needed. Tell me which repetitive task you want to automate (for example: WhatsApp replies, lead capture to CRM, or order processing), and Md Al-amin can scope it accurately. ${contact}`;
  }
  if (/(hire|book|start|contact|call|email|reach|work with|project)/.test(q)) {
    return `Md Al-amin is available for automation projects! Share a brief overview of your business workflow or connect directly:\n• WhatsApp: +8801743048258\n• Phone: +8801743048259\n• Email: alamin201282@gmail.com\n• LinkedIn: linkedin.com/in/md-alamin-871702416`;
  }
  if (/(whatsapp|wa\b|messaging)/.test(q)) {
    return `Yes—WhatsApp Business API automation is one of Md Al-amin's core specialties. Using n8n and AI models like OpenAI or Google Gemini, incoming customer messages can trigger instant FAQ replies, capture lead details into Google Sheets or your CRM, and alert your team. ${contact}`;
  }
  if (/(n8n|workflow|trigger|node|webhook|api)/.test(q)) {
    return `n8n is a visual workflow automation platform that connects your business tools—like WhatsApp, Gmail, Google Sheets, CRMs, Telegram, and AI models—using triggers, webhooks, and APIs. Whenever an event occurs (such as a new message, form submission, or order), n8n executes each step automatically without manual copy-pasting. ${contact}`;
  }
  if (/(customer support|reply|faq|agent|chatbot|support|respond)/.test(q)) {
    return `Yes! An AI Customer Support workflow uses an n8n AI Agent connected to OpenAI or Google Gemini to understand customer intent, answer FAQs accurately using your business context, collect contact details, and escalate complex requests to your team. ${contact}`;
  }
  return `I can help you identify tasks in your business that are ideal for n8n and AI automation—such as slow customer replies, missed off-hours leads, repetitive spreadsheet or CRM entry, follow-ups, email sorting, and order updates. What type of business do you run, and which manual task takes the most time? ${contact}`;
}

function initChatbot() {
  const launcher = document.getElementById('chatbot-launcher');
  const drawer = document.getElementById('chatbot-drawer');
  const closeBtn = document.getElementById('chatbot-close');
  const messagesEl = document.getElementById('chatbot-messages');
  const form = document.getElementById('chatbot-form');
  const input = document.getElementById('chatbot-input');
  const sendBtn = document.getElementById('chatbot-send-btn');
  const suggestionBtns = Array.from(document.querySelectorAll('.suggestion-btn'));

  if (!launcher || !drawer || !closeBtn || !messagesEl || !form || !input || !sendBtn) return;

  const history = [];
  let isSending = false;

  const openDrawer = () => {
    drawer.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    input.focus();
  };

  const closeDrawer = () => {
    drawer.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  };

  launcher.addEventListener('click', () => {
    if (drawer.hidden) {
      openDrawer();
    } else {
      closeDrawer();
    }
  });

  closeBtn.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) {
      closeDrawer();
    }
  });

  function appendMessage(text, role) {
    const bubble = document.createElement('div');
    bubble.className = `chat-msg ${role === 'user' ? 'chat-msg-user' : 'chat-msg-bot'}`;
    bubble.textContent = text;
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return bubble;
  }

  async function sendMessage(rawText) {
    const text = rawText.trim();
    if (!text || isSending) return;

    isSending = true;
    sendBtn.disabled = true;
    input.value = '';

    appendMessage(text, 'user');
    const typingEl = appendMessage('Thinking...', 'bot');

    let replyText = '';

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 7000);
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      replyText =
        typeof data?.reply === 'string' && data.reply.trim()
          ? data.reply.trim()
          : getLocalFallbackResponse(text);
    } catch (_err) {
      // Transparent local fallback when backend proxy or Gemini API is unavailable
      replyText = getLocalFallbackResponse(text);
    }

    typingEl.textContent = replyText;
    messagesEl.scrollTop = messagesEl.scrollHeight;

    history.push({ role: 'user', text });
    history.push({ role: 'bot', text: replyText });

    isSending = false;
    sendBtn.disabled = false;
    input.focus();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(input.value);
  });

  suggestionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sendMessage(btn.textContent || '');
    });
  });
}

/* ==========================================================================
   Bootstrap All Portfolio Modules
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initLiveWorkflowCanvas();
  initNavigation();
  initProfileImageGuard();
  initProblemCards();
  initServiceModal();
  initWorkflowDemos();
  initChatbot();
});
