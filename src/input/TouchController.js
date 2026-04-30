export default class TouchController {
    constructor() {
        this.state = {left:false,right:false,up:false,down:false,punch:false,shoot:false,special:false};
        this._punchJust = false;
        this._shootJust = false;
        this._specialJust = false;
        this._joyActive = false;
        this._joyPointerId = null;
        this._joyDX = 0;
        this._joyDY = 0;
        this._joyRadius = 44;

        this._bind('bp','punch');
        this._bind('bs','shoot');
        this._bind('bt','special');
        this._bindJoystick();
        window.addEventListener('blur', () => this.reset());
    }

    _bind(id, action) {
        const el = document.getElementById(id);
        if (!el) return;
        const dn = e => {
            e.preventDefault();
            el.classList.add('active');
            if (!this.state[action]) {
                if (action==='punch') this._punchJust = true;
                if (action==='shoot') this._shootJust = true;
                if (action==='special') this._specialJust = true;
            }
            this.state[action] = true;
        };
        const up = e => { e.preventDefault(); el.classList.remove('active'); this.state[action]=false; };
        el.addEventListener('pointerdown', dn);
        el.addEventListener('pointerup',   up);
        el.addEventListener('pointerleave',up);
        el.addEventListener('pointercancel',up);
        el.addEventListener('contextmenu', e=>e.preventDefault());
    }

    _bindJoystick() {
        const wrap = document.getElementById('joyWrap');
        const thumb = document.getElementById('joyThumb');
        if (!wrap || !thumb) return;
        this._joyWrap = wrap;
        this._joyThumb = thumb;

        const start = e => {
            e.preventDefault();
            this._joyActive = true;
            this._joyPointerId = e.pointerId;
            wrap.classList.add('active');
            this._updateStick(e.clientX, e.clientY);
            if (wrap.setPointerCapture) {
                try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
            }
        };

        const move = e => {
            if (!this._joyActive || e.pointerId !== this._joyPointerId) return;
            e.preventDefault();
            this._updateStick(e.clientX, e.clientY);
        };

        const end = e => {
            if (this._joyPointerId !== null && e.pointerId !== this._joyPointerId) return;
            e.preventDefault();
            this._joyActive = false;
            this._joyPointerId = null;
            wrap.classList.remove('active');
            this._joyDX = 0;
            this._joyDY = 0;
            this._applyDigital();
            this._renderThumb();
            if (wrap.releasePointerCapture) {
                try { wrap.releasePointerCapture(e.pointerId); } catch (_) {}
            }
        };

        wrap.addEventListener('pointerdown', start);
        wrap.addEventListener('pointermove', move);
        wrap.addEventListener('pointerup', end);
        wrap.addEventListener('pointercancel', end);
        wrap.addEventListener('pointerleave', end);
        wrap.addEventListener('contextmenu', e=>e.preventDefault());
    }

    _updateStick(clientX, clientY) {
        const rect = this._joyWrap.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        const max = Math.min(rect.width, rect.height) * 0.31;
        this._joyRadius = max;
        if (dist > max && dist > 0) {
            const r = max / dist;
            dx *= r;
            dy *= r;
        }
        this._joyDX = dx;
        this._joyDY = dy;
        this._applyDigital();
        this._renderThumb();
    }

    _applyDigital() {
        const dead = this._joyRadius * 0.22;
        this.state.left = this._joyDX < -dead;
        this.state.right = this._joyDX > dead;
        this.state.up = this._joyDY < -dead;
        this.state.down = this._joyDY > dead;
    }

    _renderThumb() {
        if (!this._joyThumb) return;
        this._joyThumb.style.transform = `translate(calc(-50% + ${this._joyDX}px), calc(-50% + ${this._joyDY}px))`;
    }

    isDown(a)  { return !!this.state[a]; }
    punchJust() { const v=this._punchJust; this._punchJust=false; return v; }
    shootJust() { const v=this._shootJust; this._shootJust=false; return v; }
    specialJust() { const v=this._specialJust; this._specialJust=false; return v; }

    reset() {
        for (const k of Object.keys(this.state)) this.state[k]=false;
        this._punchJust=false; this._shootJust=false; this._specialJust=false;
        this._joyActive=false; this._joyPointerId=null; this._joyDX=0; this._joyDY=0;
        this._renderThumb();
    }
}
