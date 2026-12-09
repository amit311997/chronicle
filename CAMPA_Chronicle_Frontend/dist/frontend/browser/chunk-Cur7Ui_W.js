var dE=Object.defineProperty;var fE=Object.defineProperties;var pE=Object.getOwnPropertyDescriptors;var ps=Object.getOwnPropertySymbols;var Hm=Object.prototype.hasOwnProperty;var Vm=Object.prototype.propertyIsEnumerable;var Um=(e,t,n)=>t in e?dE(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var v=(e,t)=>{for(var n in t||={})Hm.call(t,n)&&Um(e,n,t[n]);if(ps)for(var n of ps(t))Vm.call(t,n)&&Um(e,n,t[n]);return e};var O=(e,t)=>fE(e,pE(t));var hE=(e,t)=>{var n={};for(var r in e)Hm.call(e,r)&&t.indexOf(r)<0&&(n[r]=e[r]);if(e!=null&&ps)for(var r of ps(e))t.indexOf(r)<0&&Vm.call(e,r)&&(n[r]=e[r]);return n};var P=(e,t,n)=>new Promise((r,o)=>{var i=l=>{try{a(n.next(l))}catch(u){o(u)}},s=l=>{try{a(n.throw(l))}catch(u){o(u)}},a=l=>l.done?r(l.value):Promise.resolve(l.value).then(i,s);a((n=n.apply(e,t)).next())});function _(e){return typeof e==`function`}function gE(e){return _(e?.lift)}function j(e){return t=>{if(gE(t))return t.lift(function(n){try{return e(n,this)}catch(r){this.error(r)}});throw new TypeError(`Unable to lift unknown Observable type`)}}function Ir(e){let n=e(r=>{Error.call(r),r.stack=(/* @__PURE__ */ new Error()).stack});return n.prototype=Object.create(Error.prototype),n.prototype.constructor=n,n}var hs=Ir(e=>function(n){e(this),this.message=n?`${n.length} errors occurred during unsubscription:
${n.map((r,o)=>`${o+1}) ${r.toString()}`).join(`
  `)}`:``,this.name=`UnsubscriptionError`,this.errors=n});function Mo(e,t){if(e){let n=e.indexOf(t);0<=n&&e.splice(n,1)}}var he=class e{constructor(t){this.initialTeardown=t,this.closed=!1,this._parentage=null,this._finalizers=null}unsubscribe(){let t;if(!this.closed){this.closed=!0;let{_parentage:n}=this;if(n)if(this._parentage=null,Array.isArray(n))for(let i of n)i.remove(this);else n.remove(this);let{initialTeardown:r}=this;if(_(r))try{r()}catch(i){t=i instanceof hs?i.errors:[i]}let{_finalizers:o}=this;if(o){this._finalizers=null;for(let i of o)try{$m(i)}catch(s){t=t??[],s instanceof hs?t=[...t,...s.errors]:t.push(s)}}if(t)throw new hs(t)}}add(t){var n;if(t&&t!==this)if(this.closed)$m(t);else{if(t instanceof e){if(t.closed||t._hasParent(this))return;t._addParent(this)}(this._finalizers=(n=this._finalizers)!==null&&n!==void 0?n:[]).push(t)}}_hasParent(t){let{_parentage:n}=this;return n===t||Array.isArray(n)&&n.includes(t)}_addParent(t){let{_parentage:n}=this;this._parentage=Array.isArray(n)?(n.push(t),n):n?[n,t]:t}_removeParent(t){let{_parentage:n}=this;n===t?this._parentage=null:Array.isArray(n)&&Mo(n,t)}remove(t){let{_finalizers:n}=this;n&&Mo(n,t),t instanceof e&&t._removeParent(this)}};he.EMPTY=(()=>{let e=new he;return e.closed=!0,e})();var Gu=he.EMPTY;function gs(e){return e instanceof he||e&&`closed`in e&&_(e.remove)&&_(e.add)&&_(e.unsubscribe)}function $m(e){_(e)?e():e.unsubscribe()}var ct={onUnhandledError:null,onStoppedNotification:null,Promise:void 0,useDeprecatedSynchronousErrorHandling:!1,useDeprecatedNextContext:!1};var br={setTimeout(e,t,...n){let{delegate:r}=br;return r?.setTimeout?r.setTimeout(e,t,...n):setTimeout(e,t,...n)},clearTimeout(e){let{delegate:t}=br;return(t?.clearTimeout||clearTimeout)(e)},delegate:void 0};function ms(e){br.setTimeout(()=>{let{onUnhandledError:t}=ct;if(t)t(e);else throw e})}function Fn(){}var zm=Wu(`C`,void 0,void 0);function qm(e){return Wu(`E`,void 0,e)}function Gm(e){return Wu(`N`,e,void 0)}function Wu(e,t,n){return{kind:e,value:t,error:n}}var jn=null;function Mr(e){if(ct.useDeprecatedSynchronousErrorHandling){let t=!jn;if(t&&(jn={errorThrown:!1,error:null}),e(),t){let{errorThrown:n,error:r}=jn;if(jn=null,n)throw r}}else e()}function Wm(e){ct.useDeprecatedSynchronousErrorHandling&&jn&&(jn.errorThrown=!0,jn.error=e)}var Bn=class extends he{constructor(t){super(),this.isStopped=!1,t?(this.destination=t,gs(t)&&t.add(this)):this.destination=yE}static create(t,n,r){return new dn(t,n,r)}next(t){this.isStopped?Yu(Gm(t),this):this._next(t)}error(t){this.isStopped?Yu(qm(t),this):(this.isStopped=!0,this._error(t))}complete(){this.isStopped?Yu(zm,this):(this.isStopped=!0,this._complete())}unsubscribe(){this.closed||(this.isStopped=!0,super.unsubscribe(),this.destination=null)}_next(t){this.destination.next(t)}_error(t){try{this.destination.error(t)}finally{this.unsubscribe()}}_complete(){try{this.destination.complete()}finally{this.unsubscribe()}}};var mE=Function.prototype.bind;function Zu(e,t){return mE.call(e,t)}var Ku=class{constructor(t){this.partialObserver=t}next(t){let{partialObserver:n}=this;if(n.next)try{n.next(t)}catch(r){vs(r)}}error(t){let{partialObserver:n}=this;if(n.error)try{n.error(t)}catch(r){vs(r)}else vs(t)}complete(){let{partialObserver:t}=this;if(t.complete)try{t.complete()}catch(n){vs(n)}}};var dn=class extends Bn{constructor(t,n,r){super();let o;if(_(t)||!t)o={next:t??void 0,error:n??void 0,complete:r??void 0};else{let i;this&&ct.useDeprecatedNextContext?(i=Object.create(t),i.unsubscribe=()=>this.unsubscribe(),o={next:t.next&&Zu(t.next,i),error:t.error&&Zu(t.error,i),complete:t.complete&&Zu(t.complete,i)}):o=t}this.destination=new Ku(o)}};function vs(e){ct.useDeprecatedSynchronousErrorHandling?Wm(e):ms(e)}function vE(e){throw e}function Yu(e,t){let{onStoppedNotification:n}=ct;n&&br.setTimeout(()=>n(e,t))}var yE={closed:!0,next:Fn,error:vE,complete:Fn};function B(e,t,n,r,o){return new Qu(e,t,n,r,o)}var Qu=class extends Bn{constructor(t,n,r,o,i,s){super(t),this.onFinalize=i,this.shouldUnsubscribe=s,this._next=n?function(a){try{n(a)}catch(l){t.error(l)}}:super._next,this._error=o?function(a){try{o(a)}catch(l){t.error(l)}finally{this.unsubscribe()}}:super._error,this._complete=r?function(){try{r()}catch(a){t.error(a)}finally{this.unsubscribe()}}:super._complete}unsubscribe(){var t;if(!this.shouldUnsubscribe||this.shouldUnsubscribe()){let{closed:n}=this;super.unsubscribe(),!n&&((t=this.onFinalize)===null||t===void 0||t.call(this))}}};function Ge(e,t){return j((n,r)=>{let o=0;n.subscribe(B(r,i=>e.call(t,i,o++)&&r.next(i)))})}var Tr=typeof Symbol==`function`&&Symbol.observable||`@@observable`;function dt(e){return e}function ys(...e){return Xu(e)}function Xu(e){return e.length===0?dt:e.length===1?e[0]:function(n){return e.reduce((r,o)=>o(r),n)}}var N=class e{constructor(t){t&&(this._subscribe=t)}lift(t){let n=new e;return n.source=this,n.operator=t,n}subscribe(t,n,r){let o=xE(t)?t:new dn(t,n,r);return Mr(()=>{let{operator:i,source:s}=this;o.add(i?i.call(o,s):s?this._subscribe(o):this._trySubscribe(o))}),o}_trySubscribe(t){try{return this._subscribe(t)}catch(n){t.error(n)}}forEach(t,n){return n=Zm(n),new n((r,o)=>{let i=new dn({next:s=>{try{t(s)}catch(a){o(a),i.unsubscribe()}},error:o,complete:r});this.subscribe(i)})}_subscribe(t){var n;return(n=this.source)===null||n===void 0?void 0:n.subscribe(t)}[Tr](){return this}pipe(...t){return Xu(t)(this)}toPromise(t){return t=Zm(t),new t((n,r)=>{let o;this.subscribe(i=>o=i,i=>r(i),()=>n(o))})}};N.create=e=>new N(e);function Zm(e){var t;return(t=e??ct.Promise)!==null&&t!==void 0?t:Promise}function wE(e){return e&&_(e.next)&&_(e.error)&&_(e.complete)}function xE(e){return e&&e instanceof Bn||wE(e)&&gs(e)}var Ym=Ir(e=>function(){e(this),this.name=`ObjectUnsubscribedError`,this.message=`object unsubscribed`});var oe=class extends N{constructor(){super(),this.closed=!1,this.currentObservers=null,this.observers=[],this.isStopped=!1,this.hasError=!1,this.thrownError=null}lift(t){let n=new ws(this,this);return n.operator=t,n}_throwIfClosed(){if(this.closed)throw new Ym}next(t){Mr(()=>{if(this._throwIfClosed(),!this.isStopped){this.currentObservers||(this.currentObservers=Array.from(this.observers));for(let n of this.currentObservers)n.next(t)}})}error(t){Mr(()=>{if(this._throwIfClosed(),!this.isStopped){this.hasError=this.isStopped=!0,this.thrownError=t;let{observers:n}=this;for(;n.length;)n.shift().error(t)}})}complete(){Mr(()=>{if(this._throwIfClosed(),!this.isStopped){this.isStopped=!0;let{observers:t}=this;for(;t.length;)t.shift().complete()}})}unsubscribe(){this.isStopped=this.closed=!0,this.observers=this.currentObservers=null}get observed(){var t;return((t=this.observers)===null||t===void 0?void 0:t.length)>0}_trySubscribe(t){return this._throwIfClosed(),super._trySubscribe(t)}_subscribe(t){return this._throwIfClosed(),this._checkFinalizedStatuses(t),this._innerSubscribe(t)}_innerSubscribe(t){let{hasError:n,isStopped:r,observers:o}=this;return n||r?Gu:(this.currentObservers=null,o.push(t),new he(()=>{this.currentObservers=null,Mo(o,t)}))}_checkFinalizedStatuses(t){let{hasError:n,thrownError:r,isStopped:o}=this;n?t.error(r):o&&t.complete()}asObservable(){let t=new N;return t.source=this,t}};oe.create=(e,t)=>new ws(e,t);var ws=class extends oe{constructor(t,n){super(),this.destination=t,this.source=n}next(t){var n,r;(r=(n=this.destination)===null||n===void 0?void 0:n.next)===null||r===void 0||r.call(n,t)}error(t){var n,r;(r=(n=this.destination)===null||n===void 0?void 0:n.error)===null||r===void 0||r.call(n,t)}complete(){var t,n;(n=(t=this.destination)===null||t===void 0?void 0:t.complete)===null||n===void 0||n.call(t)}_subscribe(t){var n,r;return(r=(n=this.source)===null||n===void 0?void 0:n.subscribe(t))!==null&&r!==void 0?r:Gu}};var ve=class extends oe{constructor(t){super(),this._value=t}get value(){return this.getValue()}_subscribe(t){let n=super._subscribe(t);return!n.closed&&t.next(this._value),n}getValue(){let{hasError:t,thrownError:n,_value:r}=this;if(t)throw n;return this._throwIfClosed(),r}next(t){super.next(this._value=t)}};var ye=new N(e=>e.complete());function Km(e){return e&&_(e.schedule)}function Qm(e){return e[e.length-1]}function xs(e){return _(Qm(e))?e.pop():void 0}function fn(e){return Km(Qm(e))?e.pop():void 0}function Jm(e,t,n,r){function o(i){return i instanceof n?i:new n(function(s){s(i)})}return new(n||(n=Promise))(function(i,s){function a(c){try{u(r.next(c))}catch(d){s(d)}}function l(c){try{u(r.throw(c))}catch(d){s(d)}}function u(c){c.done?i(c.value):o(c.value).then(a,l)}u((r=r.apply(e,t||[])).next())})}function Xm(e){var t=typeof Symbol==`function`&&Symbol.iterator,n=t&&e[t],r=0;if(n)return n.call(e);if(e&&typeof e.length==`number`)return{next:function(){return e&&r>=e.length&&(e=void 0),{value:e&&e[r++],done:!e}}};throw new TypeError(t?`Object is not iterable.`:`Symbol.iterator is not defined.`)}function Un(e){return this instanceof Un?(this.v=e,this):new Un(e)}function ev(e,t,n){if(!Symbol.asyncIterator)throw new TypeError(`Symbol.asyncIterator is not defined.`);var r=n.apply(e,t||[]),o,i=[];return o=Object.create((typeof AsyncIterator==`function`?AsyncIterator:Object).prototype),a(`next`),a(`throw`),a(`return`,s),o[Symbol.asyncIterator]=function(){return this},o;function s(p){return function(g){return Promise.resolve(g).then(p,d)}}function a(p,g){r[p]&&(o[p]=function(D){return new Promise(function(w,M){i.push([p,D,w,M])>1||l(p,D)})},g&&(o[p]=g(o[p])))}function l(p,g){try{u(r[p](g))}catch(D){f(i[0][3],D)}}function u(p){p.value instanceof Un?Promise.resolve(p.value.v).then(c,d):f(i[0][2],p)}function c(p){l(`next`,p)}function d(p){l(`throw`,p)}function f(p,g){p(g),i.shift(),i.length&&l(i[0][0],i[0][1])}}function tv(e){if(!Symbol.asyncIterator)throw new TypeError(`Symbol.asyncIterator is not defined.`);var t=e[Symbol.asyncIterator],n;return t?t.call(e):(e=typeof Xm==`function`?Xm(e):e[Symbol.iterator](),n={},r(`next`),r(`throw`),r(`return`),n[Symbol.asyncIterator]=function(){return this},n);function r(i){n[i]=e[i]&&function(s){return new Promise(function(a,l){s=e[i](s),o(a,l,s.done,s.value)})}}function o(i,s,a,l){Promise.resolve(l).then(function(u){i({value:u,done:a})},s)}}var Ds=(e=>e&&typeof e.length==`number`&&typeof e!=`function`);function Cs(e){return _(e?.then)}function Es(e){return _(e[Tr])}function Ss(e){return Symbol.asyncIterator&&_(e?.[Symbol.asyncIterator])}function Is(e){return/* @__PURE__ */ new TypeError(`You provided ${e!==null&&typeof e==`object`?`an invalid object`:`'${e}'`} where a stream was expected. You can provide an Observable, Promise, ReadableStream, Array, AsyncIterable, or Iterable.`)}function DE(){return typeof Symbol!=`function`||!Symbol.iterator?`@@iterator`:Symbol.iterator}var bs=DE();function Ms(e){return _(e?.[bs])}function Ts(e){return ev(this,arguments,function*(){let n=e.getReader();try{for(;;){let{value:r,done:o}=yield Un(n.read());if(o)return yield Un(void 0);yield yield Un(r)}}finally{n.releaseLock()}})}function _s(e){return _(e?.getReader)}function ce(e){if(e instanceof N)return e;if(e!=null){if(Es(e))return CE(e);if(Ds(e))return EE(e);if(Cs(e))return SE(e);if(Ss(e))return nv(e);if(Ms(e))return IE(e);if(_s(e))return bE(e)}throw Is(e)}function CE(e){return new N(t=>{let n=e[Tr]();if(_(n.subscribe))return n.subscribe(t);throw new TypeError(`Provided object does not correctly implement Symbol.observable`)})}function EE(e){return new N(t=>{for(let n=0;n<e.length&&!t.closed;n++)t.next(e[n]);t.complete()})}function SE(e){return new N(t=>{e.then(n=>{t.closed||(t.next(n),t.complete())},n=>t.error(n)).then(null,ms)})}function IE(e){return new N(t=>{for(let n of e)if(t.next(n),t.closed)return;t.complete()})}function nv(e){return new N(t=>{ME(e,t).catch(n=>t.error(n))})}function bE(e){return nv(Ts(e))}function ME(e,t){var n,r,o,i;return Jm(this,void 0,void 0,function*(){try{for(n=tv(e);r=yield n.next(),!r.done;){let s=r.value;if(t.next(s),t.closed)return}}catch(s){o={error:s}}finally{try{r&&!r.done&&(i=n.return)&&(yield i.call(n))}finally{if(o)throw o.error}}t.complete()})}function Fe(e,t,n,r=0,o=!1){let i=t.schedule(function(){n(),o?e.add(this.schedule(null,r)):this.unsubscribe()},r);if(e.add(i),!o)return i}function As(e,t=0){return j((n,r)=>{n.subscribe(B(r,o=>Fe(r,e,()=>r.next(o),t),()=>Fe(r,e,()=>r.complete(),t),o=>Fe(r,e,()=>r.error(o),t)))})}function Ns(e,t=0){return j((n,r)=>{r.add(e.schedule(()=>n.subscribe(r),t))})}function rv(e,t){return ce(e).pipe(Ns(t),As(t))}function ov(e,t){return ce(e).pipe(Ns(t),As(t))}function iv(e,t){return new N(n=>{let r=0;return t.schedule(function(){r===e.length?n.complete():(n.next(e[r++]),n.closed||this.schedule())})})}function sv(e,t){return new N(n=>{let r;return Fe(n,t,()=>{r=e[bs](),Fe(n,t,()=>{let o,i;try{({value:o,done:i}=r.next())}catch(s){n.error(s);return}i?n.complete():n.next(o)},0,!0)}),()=>_(r?.return)&&r.return()})}function Rs(e,t){if(!e)throw new Error(`Iterable cannot be null`);return new N(n=>{Fe(n,t,()=>{let r=e[Symbol.asyncIterator]();Fe(n,t,()=>{r.next().then(o=>{o.done?n.complete():n.next(o.value)})},0,!0)})})}function av(e,t){return Rs(Ts(e),t)}function lv(e,t){if(e!=null){if(Es(e))return rv(e,t);if(Ds(e))return iv(e,t);if(Cs(e))return ov(e,t);if(Ss(e))return Rs(e,t);if(Ms(e))return sv(e,t);if(_s(e))return av(e,t)}throw Is(e)}function ie(e,t){return t?lv(e,t):ce(e)}function A(...e){return ie(e,fn(e))}function Ju(e,t){let n=_(e)?e:()=>e,r=o=>o.error(n());return new N(t?o=>t.schedule(r,0,o):r)}function ks(e){return!!e&&(e instanceof N||_(e.lift)&&_(e.subscribe))}var Ht=Ir(e=>function(){e(this),this.name=`EmptyError`,this.message=`no elements in sequence`});function Os(e,t){let n=typeof t==`object`;return new Promise((r,o)=>{let i=new dn({next:s=>{r(s),i.unsubscribe()},error:o,complete:()=>{n?r(t.defaultValue):o(new Ht)}});e.subscribe(i)})}function G(e,t){return j((n,r)=>{let o=0;n.subscribe(B(r,i=>{r.next(e.call(t,i,o++))}))})}var{isArray:TE}=Array;function _E(e,t){return TE(t)?e(...t):e(t)}function Ps(e){return G(t=>_E(e,t))}var{isArray:AE}=Array,{getPrototypeOf:NE,prototype:RE,keys:kE}=Object;function Ls(e){if(e.length===1){let t=e[0];if(AE(t))return{args:t,keys:null};if(OE(t)){let n=kE(t);return{args:n.map(r=>t[r]),keys:n}}}return{args:e,keys:null}}function OE(e){return e&&typeof e==`object`&&NE(e)===RE}function Fs(e,t){return e.reduce((n,r,o)=>(n[r]=t[o],n),{})}function js(...e){let t=fn(e),n=xs(e),{args:r,keys:o}=Ls(e);if(r.length===0)return ie([],t);let i=new N(PE(r,t,o?s=>Fs(o,s):dt));return n?i.pipe(Ps(n)):i}function PE(e,t,n=dt){return r=>{uv(t,()=>{let{length:o}=e,i=new Array(o),s=o,a=o;for(let l=0;l<o;l++)uv(t,()=>{let u=ie(e[l],t),c=!1;u.subscribe(B(r,d=>{i[l]=d,c||(c=!0,a--),a||r.next(n(i.slice()))},()=>{--s||r.complete()}))},r)},r)}}function uv(e,t,n){e?Fe(n,e,t):t()}function cv(e,t,n,r,o,i,s,a){let l=[],u=0,c=0,d=!1,f=()=>{d&&!l.length&&!u&&t.complete()},p=D=>u<r?g(D):l.push(D),g=D=>{i&&t.next(D),u++;let w=!1;ce(n(D,c++)).subscribe(B(t,M=>{o?.(M),i?p(M):t.next(M)},()=>{w=!0},void 0,()=>{if(w)try{for(u--;l.length&&u<r;){let M=l.shift();s?Fe(t,s,()=>g(M)):g(M)}f()}catch(M){t.error(M)}}))};return e.subscribe(B(t,p,()=>{d=!0,f()})),()=>{a?.()}}function Se(e,t,n=1/0){return _(t)?Se((r,o)=>G((i,s)=>t(r,i,o,s))(ce(e(r,o))),n):(typeof t==`number`&&(n=t),j((r,o)=>cv(r,o,e,n)))}function _r(e=1/0){return Se(dt,e)}function dv(){return _r(1)}function Ar(...e){return dv()(ie(e,fn(e)))}function To(e){return new N(t=>{ce(e()).subscribe(t)})}function LE(...e){let t=xs(e),{args:n,keys:r}=Ls(e),o=new N(i=>{let{length:s}=n;if(!s){i.complete();return}let a=new Array(s),l=s,u=s;for(let c=0;c<s;c++){let d=!1;ce(n[c]).subscribe(B(i,f=>{d||(d=!0,u--),a[c]=f},()=>l--,void 0,()=>{(!l||!d)&&(u||i.next(r?Fs(r,a):a),i.complete())}))}});return t?o.pipe(Ps(t)):o}var FE=new N(Fn);function pn(e){return j((t,n)=>{let r=null,o=!1,i;r=t.subscribe(B(n,void 0,void 0,s=>{i=ce(e(s,pn(e)(t))),r?(r.unsubscribe(),r=null,i.subscribe(n)):o=!0})),o&&(r.unsubscribe(),r=null,i.subscribe(n))})}function Hn(e,t){return _(t)?Se(e,t,1):Se(e,1)}function fv(e){return j((t,n)=>{let r=!1;t.subscribe(B(n,o=>{r=!0,n.next(o)},()=>{r||n.next(e),n.complete()}))})}function hn(e){return e<=0?()=>ye:j((t,n)=>{let r=0;t.subscribe(B(n,o=>{++r<=e&&(n.next(o),e<=r&&n.complete())}))})}function pv(e=jE){return j((t,n)=>{let r=!1;t.subscribe(B(n,o=>{r=!0,n.next(o)},()=>r?n.complete():n.error(e())))})}function jE(){return new Ht}function Nr(e){return j((t,n)=>{try{t.subscribe(n)}finally{n.add(e)}})}function Vt(e,t){let n=arguments.length>=2;return r=>r.pipe(e?Ge((o,i)=>e(o,i,r)):dt,hn(1),n?fv(t):pv(()=>new Ht))}function Bs(e){return e<=0?()=>ye:j((t,n)=>{let r=[];t.subscribe(B(n,o=>{r.push(o),e<r.length&&r.shift()},()=>{for(let o of r)n.next(o);n.complete()},void 0,()=>{r=null}))})}function ec(...e){let t=fn(e);return j((n,r)=>{(t?Ar(e,n,t):Ar(e,n)).subscribe(r)})}function je(e,t){return j((n,r)=>{let o=null,i=0,s=!1,a=()=>s&&!o&&r.complete();n.subscribe(B(r,l=>{o?.unsubscribe();let u=0,c=i++;ce(e(l,c)).subscribe(o=B(r,d=>r.next(t?t(l,d,c,u++):d),()=>{o=null,a()}))},()=>{s=!0,a()}))})}function _o(e){return j((t,n)=>{ce(e).subscribe(B(n,()=>n.complete(),Fn)),!n.closed&&t.subscribe(n)})}function Qe(e,t,n){let r=_(e)||t||n?{next:e,error:t,complete:n}:e;return r?j((o,i)=>{var s;(s=r.subscribe)===null||s===void 0||s.call(r);let a=!0;o.subscribe(B(i,l=>{var u;(u=r.next)===null||u===void 0||u.call(r,l),i.next(l)},()=>{var l;a=!1,(l=r.complete)===null||l===void 0||l.call(r),i.complete()},l=>{var u;a=!1,(u=r.error)===null||u===void 0||u.call(r,l),i.error(l)},()=>{var l,u;a&&((l=r.unsubscribe)===null||l===void 0||l.call(r)),(u=r.finalize)===null||u===void 0||u.call(r)}))}):dt}var Ao=[null];var Us=[!1];var Vn=1;var BE=null;var se=Symbol(`SIGNAL`);function E(e){let t=Ao[0];return Ao[0]=e,t}function Hs(){return Ao[0]}var gn={version:0,lastCleanEpoch:0,dirty:!1,producers:void 0,producersTail:void 0,consumers:void 0,consumersTail:void 0,recomputing:!1,consumerAllowSignalWrites:!1,consumerIsAlwaysLive:!1,kind:`unknown`,producerMustRecompute:()=>!1,producerRecomputeValue:()=>{},consumerMarkedDirty:()=>{},consumerOnSignalRead:()=>{}};function $t(e){if(Us[0])throw new Error(``);let t=Ao[0];if(t===null)return;t.consumerOnSignalRead(e);let n=t.producersTail;if(n!==void 0&&n.producer===e)return;let r,o=t.recomputing;if(o&&(r=n!==void 0?n.nextProducer:t.producers,r!==void 0&&r.producer===e)){t.producersTail=r,r.lastReadVersion=e.version,r.knownValidAtEpoch=Vn;return}let i=e.consumersTail;if(i!==void 0&&i.consumer===t&&(!o||i.knownValidAtEpoch===Vn))return;let s=kr(t),a={producer:e,consumer:t,nextProducer:r,prevConsumer:void 0,knownValidAtEpoch:Vn,lastReadVersion:e.version,nextConsumer:void 0};t.producersTail=a,n!==void 0?n.nextProducer=a:t.producers=a,s&&vv(e,a)}function hv(){Vn++}function mn(e){if(!(kr(e)&&!e.dirty)&&!(!e.dirty&&e.lastCleanEpoch===Vn)){if(!e.producerMustRecompute(e)&&!No(e)){Rr(e);return}e.producerRecomputeValue(e),Rr(e)}}function tc(e){if(e.consumers===void 0)return;let t=Us[0];Us[0]=!0;try{for(let n=e.consumers;n!==void 0;n=n.nextConsumer){let r=n.consumer;r.dirty||UE(r)}}finally{Us[0]=t}}function nc(){return Ao[0]?.consumerAllowSignalWrites!==!1}function UE(e){e.dirty=!0,tc(e),e.consumerMarkedDirty?.(e)}function Rr(e){e.dirty=!1,e.lastCleanEpoch=Vn}function vn(e){return e&&gv(e),E(e)}function gv(e){if(e.producersTail?.knownValidAtEpoch===Vn){let t=e.producers;for(;t!==void 0;)t.knownValidAtEpoch=null,t=t.nextProducer}e.producersTail=void 0,e.recomputing=!0}function qn(e,t){E(t),e&&mv(e)}function mv(e){e.recomputing=!1;let t=e.producersTail,n=t!==void 0?t.nextProducer:e.producers;if(n!==void 0){if(kr(e))do n=rc(n);while(n!==void 0);t!==void 0?t.nextProducer=void 0:e.producers=void 0}}function No(e){for(let t=e.producers;t!==void 0;t=t.nextProducer){let n=t.producer,r=t.lastReadVersion;if(r!==n.version||(mn(n),r!==n.version))return!0}return!1}function Gn(e){if(kr(e)){let t=e.producers;for(;t!==void 0;)t=rc(t)}e.producers=void 0,e.producersTail=void 0,e.consumers=void 0,e.consumersTail=void 0}function vv(e,t){let n=e.consumersTail,r=kr(e);if(n!==void 0?(t.nextConsumer=n.nextConsumer,n.nextConsumer=t):(t.nextConsumer=void 0,e.consumers=t),t.prevConsumer=n,e.consumersTail=t,!r)for(let o=e.producers;o!==void 0;o=o.nextProducer)vv(o.producer,o)}function rc(e){let t=e.producer,n=e.nextProducer,r=e.nextConsumer,o=e.prevConsumer;if(e.nextConsumer=void 0,e.prevConsumer=void 0,r!==void 0?r.prevConsumer=o:t.consumersTail=o,o!==void 0)o.nextConsumer=r;else if(t.consumers=r,!kr(t)){let i=t.producers;for(;i!==void 0;)i=rc(i)}return n}function kr(e){return e.consumerIsAlwaysLive||e.consumers!==void 0}function Ro(e){BE?.(e)}function ko(e,t){return Object.is(e,t)}function Oo(e,t){let n=Object.create(HE);n.computation=e,t!==void 0&&(n.equal=t);let r=()=>{if(mn(n),$t(n),n.value===Xe)throw n.error;return n.value};return r[se]=n,Ro(n),r}var $n=Symbol(`UNSET`);var zn=Symbol(`COMPUTING`);var Xe=Symbol(`ERRORED`);var HE=O(v({},gn),{value:$n,dirty:!0,error:null,equal:ko,kind:`computed`,producerMustRecompute(e){return e.value===$n||e.value===zn},producerRecomputeValue(e){if(e.value===zn)throw new Error(``);let t=e.value;e.value=zn;let n=vn(e),r,o=!1;try{r=e.computation(),E(null),o=t!==$n&&t!==Xe&&r!==Xe&&e.equal(t,r),e.error=null}catch(i){r=Xe,e.error=i}finally{qn(e,n)}if(o){e.value=t;return}e.value=r,e.version++}});function VE(){throw new Error}var yv=VE;function wv(e){yv(e)}function oc(e){yv=e}var $E=null;function ic(e,t){let n=Object.create(Po);n.value=e,t!==void 0&&(n.equal=t);let r=()=>xv(n);return r[se]=n,Ro(n),[r,s=>zt(n,s),s=>Vs(n,s)]}function xv(e){return $t(e),e.value}function zt(e,t){nc()||wv(e),e.equal(e.value,t)||(e.value=t,zE(e))}function Vs(e,t){nc()||wv(e),zt(e,t(e.value))}var Po=O(v({},gn),{equal:ko,value:void 0,kind:`signal`});function zE(e){e.version++,hv(),tc(e),$E?.(e)}var sc=O(v({},gn),{consumerIsAlwaysLive:!0,consumerAllowSignalWrites:!0,dirty:!0,kind:`effect`});function ac(e){if(e.dirty=!1,e.version>0&&!No(e))return;e.version++;let t=vn(e);try{e.cleanup(),e.fn()}finally{qn(e,t)}}var lc=[void 0];function $s(){return lc[0]}function Dt(e){let t=lc[0];return lc[0]=e,t}var Dv=Symbol(`NotFound`);function Or(e){return e===Dv||e?.name===`ɵNotFound`}function uc(e,t,n){let r=Object.create(qE);r.source=e,r.computation=t,n!=null&&(r.equal=n);let i=()=>{if(mn(r),$t(r),r.value===Xe)throw r.error;return r.value};return i[se]=r,Ro(r),i}function cc(e,t){mn(e),zt(e,t),Rr(e),e.error=null}function Cv(e,t){if(mn(e),e.value===Xe)throw e.error;Vs(e,t),Rr(e)}var qE=O(v({},gn),{value:$n,dirty:!0,error:null,equal:ko,kind:`linkedSignal`,producerMustRecompute(e){return e.value===$n||e.value===zn},producerRecomputeValue(e){if(e.value===zn)throw new Error(``);let t=e.value;e.value=zn;let n=vn(e),r,o=!1;try{let i=e.source(),s=t!==$n&&t!==Xe,a=s?{source:e.sourceValue,value:t}:void 0;r=e.computation(i,a),e.sourceValue=i,E(null),o=s&&r!==Xe&&e.equal(t,r),e.error=null}catch(i){r=Xe,e.error=i}finally{qn(e,n)}if(o){e.value=t;return}e.value=r,e.version++}});function Ev(e){let t=E(null);try{return e()}finally{E(t)}}var bc=`https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss`;var m=class extends Error{code;constructor(t,n){super(et(t,n)),this.code=t}};function GE(e){return`NG0${Math.abs(e)}`}function et(e,t){return`${GE(e)}${t?`: `+t:``}`}function U(e){for(let t in e)if(e[t]===U)return t;throw Error(``)}function _v(e,t){for(let n in t)Object.hasOwn(t,n)&&!Object.hasOwn(e,n)&&(e[n]=t[n])}function Ho(e){if(typeof e==`string`)return e;if(Array.isArray(e))return`[${e.map(Ho).join(`, `)}]`;if(e==null)return``+e;let t=e.overriddenName||e.name;if(t)return`${t}`;let n=e.toString();if(n==null)return``+n;let r=n.indexOf(`
`);return r>=0?n.slice(0,r):n}function Ks(e,t){return e?t?`${e} ${t}`:e:t||``}var WE=U({__forward_ref__:U});function Qs(e){return e.__forward_ref__=Qs,e}function we(e){return Mc(e)?e():e}function Mc(e){return typeof e==`function`&&Object.hasOwn(e,WE)&&e.__forward_ref__===Qs}function b(e){return{token:e.token,providedIn:e.providedIn||null,factory:e.factory,value:void 0}}function jr(e){return{providers:e.providers||[],imports:e.imports||[]}}function Vo(e){return ZE(e,Xs)}function Tc(e){return Vo(e)!==null}function ZE(e,t){return Object.hasOwn(e,t)&&e[t]||null}function YE(e){return(e?.[Xs]??null)||null}function fc(e){return e&&Object.hasOwn(e,qs)?e[qs]:null}var Xs=U({ɵprov:U});var qs=U({ɵinj:U});var y=class{_desc;ngMetadataName=`InjectionToken`;ɵprov;constructor(t,n){this._desc=t,this.ɵprov=void 0,typeof n==`number`?this.__NG_ELEMENT_ID__=n:n!==void 0&&(this.ɵprov=b({token:this,providedIn:n.providedIn||`root`,factory:n.factory}))}get multi(){return this}toString(){return`InjectionToken ${this._desc}`}};function _c(e){return e&&!!e.ɵproviders}var $o=U({ɵcmp:U});var zo=U({ɵdir:U});var Ac=U({ɵpipe:U});var Nc=U({ɵmod:U});var jo=U({ɵfac:U});var Qn=U({__NG_ELEMENT_ID__:U});var Sv=U({__NG_ENV_ID__:U});function Av(e){return ea(e,`@NgModule`),e[Nc]||null}function xn(e){return ea(e,`@Component`),e[$o]||null}function Js(e){return ea(e,`@Directive`),e[zo]||null}function Nv(e){return ea(e,`@Pipe`),e[Ac]||null}function ea(e,t){if(e==null)throw new m(-919,!1)}function Be(e){return typeof e==`string`?e:e==null?``:String(e)}var Rv=U({ngErrorCode:U});var KE=U({ngErrorMessage:U});var QE=U({ngTokenPath:U});function Rc(e,t){return kv(``,-200,t)}function ta(e,t){throw new m(-201,!1)}function kv(e,t,n){let r=new m(t,e);return r[Rv]=t,r[KE]=e,n&&(r[QE]=n),r}function XE(e){return e[Rv]}var pc;function Ov(){return pc}function Ae(e){let t=pc;return pc=e,t}function kc(e,t,n){let r=Vo(e);if(r&&r.providedIn==`root`)return r.value===void 0?r.value=r.factory():r.value;if(n&8)return null;if(t!==void 0)return t;ta(e,``)}var tt=globalThis;var Wn={};var eS=`__NG_DI_FLAG__`;var hc=class{injector;constructor(t){this.injector=t}retrieve(t,n){let r=Zn(n)||0;try{return this.injector.get(t,r&8?null:Wn,r)}catch(o){if(Or(o))return o;throw o}}};function tS(e,t=0){let n=$s();if(n===void 0)throw new m(-203,!1);if(n===null)return kc(e,void 0,t);{let r=nS(t),o=n.retrieve(e,r);if(Or(o)){if(r.optional)return null;throw o}return o}}function S(e,t=0){return(Ov()||tS)(we(e),t)}function h(e,t){return S(e,Zn(t))}function Zn(e){return typeof e>`u`||typeof e==`number`?e:0|(e.optional&&8)|(e.host&&1)|(e.self&&2)|(e.skipSelf&&4)}function nS(e){return{optional:!!(e&8),host:!!(e&1),self:!!(e&2),skipSelf:!!(e&4)}}function gc(e){let t=[];for(let n=0;n<e.length;n++){let r=we(e[n]);if(Array.isArray(r)){if(r.length===0)throw new m(900,!1);let o,i=0;for(let s=0;s<r.length;s++){let a=r[s],l=rS(a);typeof l==`number`?l===-1?o=a.token:i|=l:o=a}t.push(S(o,i))}else t.push(S(r))}return t}function rS(e){return e[eS]}function wn(e,t){return Object.hasOwn(e,jo)?e[jo]:null}function Pv(e,t,n){if(e.length!==t.length)return!1;for(let r=0;r<e.length;r++){let o=e[r],i=t[r];if(n&&(o=n(o),i=n(i)),i!==o)return!1}return!0}function Lv(e){return e.flat(Number.POSITIVE_INFINITY)}function na(e,t){e.forEach(n=>Array.isArray(n)?na(n,t):t(n))}function Oc(e,t,n){t>=e.length?e.push(n):e.splice(t,0,n)}function qo(e,t){return t>=e.length-1?e.pop():e.splice(t,1)[0]}function Fv(e,t,n,r){let o=e.length;if(o==t)e.push(n,r);else if(o===1)e.push(r,e[0]),e[0]=n;else{for(o--,e.push(e[o-1],e[o]);o>t;){let i=o-2;e[o]=e[i],o--}e[t]=n,e[t+1]=r}}function ra(e,t,n){let r=Br(e,t);return r>=0?e[r|1]=n:(r=~r,Fv(e,r,t,n)),r}function oa(e,t){let n=Br(e,t);if(n>=0)return e[n|1]}function Br(e,t){return oS(e,t,1)}function oS(e,t,n){let r=0,o=e.length>>n;for(;o!==r;){let i=r+(o-r>>1),s=e[i<<n];if(t===s)return i<<n;s>t?o=i:r=i+1}return~(o<<n)}var Dn={};var be=[];var Zt=new y(``);var Pc=new y(``,-1);var Lc=new y(``);var Lr=class{get(t,n=Wn){if(n===Wn){let o=kv(``,-201);throw o.name=`ɵNotFound`,o}return n}};function nt(e){return{ɵproviders:e}}function jv(e){return nt([{provide:Zt,multi:!0,useValue:e}])}function Bv(...e){return{ɵproviders:Fc(!0,e),ɵfromNgModule:!0}}function Fc(e,...t){let n=[],r=/* @__PURE__ */ new Set,o,i=s=>{n.push(s)};return na(t,s=>{let a=s;Gs(a,i,[],r)&&(o||=[],o.push(a))}),o!==void 0&&Uv(o,i),n}function Uv(e,t){for(let n=0;n<e.length;n++){let{ngModule:r,providers:o}=e[n];jc(o,i=>{t(i,r)})}}function Gs(e,t,n,r){if(e=we(e),!e)return!1;let o=null,i=fc(e),s=!i&&xn(e);if(!i&&!s){let l=e.ngModule;if(i=fc(l),i)o=l;else return!1}else{if(s&&!s.standalone)return!1;o=e}let a=r.has(o);if(s){if(a)return!1;if(r.add(o),s.dependencies){let l=typeof s.dependencies==`function`?s.dependencies():s.dependencies;for(let u of l)Gs(u,t,n,r)}}else if(i){if(i.imports!=null&&!a){r.add(o);let u;na(i.imports,c=>{Gs(c,t,n,r)&&(u||=[],u.push(c))}),u!==void 0&&Uv(u,t)}if(!a){let u=wn(o)||(()=>new o);t({provide:o,useFactory:u,deps:be},o),t({provide:Lc,useValue:o,multi:!0},o),t({provide:Zt,useValue:()=>S(o),multi:!0},o)}let l=i.providers;if(l!=null&&!a){let u=e;jc(l,c=>{t(c,u)})}}else return!1;return o!==e&&e.providers!==void 0}function jc(e,t){for(let n of e)_c(n)&&(n=n.ɵproviders),Array.isArray(n)?jc(n,t):t(n)}var iS=U({provide:String,useValue:U});function Hv(e){return e!==null&&typeof e==`object`&&iS in e}function sS(e){return!!(e&&e.useExisting)}function aS(e){return!!(e&&e.useFactory)}function Yn(e){return typeof e==`function`}function Vv(e){return!!e.useClass}var Go=new y(``);var zs={};var Iv={};var dc;function Wo(){return dc===void 0&&(dc=new Lr),dc}var te=class{};var Kn=class extends te{parent;source;scopes;records=/* @__PURE__ */ new Map;_ngOnDestroyHooks=/* @__PURE__ */ new Set;_onDestroyHooks=[];get destroyed(){return this._destroyed}_destroyed=!1;injectorDefTypes;constructor(t,n,r,o){super(),this.parent=n,this.source=r,this.scopes=o,vc(t,s=>this.processProvider(s)),this.records.set(Pc,Pr(void 0,this)),o.has(`environment`)&&this.records.set(te,Pr(void 0,this));let i=this.records.get(Go);i!=null&&typeof i.value==`string`&&this.scopes.add(i.value),this.injectorDefTypes=new Set(this.get(Lc,be,{self:!0}))}retrieve(t,n){let r=Zn(n)||0;try{return this.get(t,Wn,r)}catch(o){if(Or(o))return o;throw o}}destroy(){Lo(this),this._destroyed=!0;let t=E(null);try{for(let r of this._ngOnDestroyHooks)r.ngOnDestroy();let n=this._onDestroyHooks;this._onDestroyHooks=[];for(let r of n)r()}finally{this.records.clear(),this._ngOnDestroyHooks.clear(),this.injectorDefTypes.clear(),E(t)}}onDestroy(t){return Lo(this),this._onDestroyHooks.push(t),()=>this.removeOnDestroy(t)}runInContext(t){Lo(this);let n=Dt(this),r=Ae(void 0);try{return t()}finally{Dt(n),Ae(r)}}get(t,n=Wn,r){if(Lo(this),Object.hasOwn(t,Sv))return t[Sv](this);let o=Zn(r),s=Dt(this),a=Ae(void 0);try{if(!(o&4)){let u=this.records.get(t);if(u===void 0){let c=fS(t)&&Vo(t);c&&this.injectableDefInScope(c)?u=Pr(mc(t),zs):u=null,this.records.set(t,u)}if(u!=null)return this.hydrate(t,u,o)}let l=o&2?Wo():this.parent;return n=o&8&&n===Wn?null:n,l.get(t,n)}catch(l){let u=XE(l);throw u===-200||u===-201?new m(u,null):l}finally{Ae(a),Dt(s)}}resolveInjectorInitializers(){let t=E(null),n=Dt(this),r=Ae(void 0);try{let i=this.get(Zt,be,{self:!0});for(let s of i)s()}finally{Dt(n),Ae(r),E(t)}}toString(){return`R3Injector[...]`}processProvider(t){t=we(t);let n=Yn(t)?t:we(t&&t.provide),r=uS(t);if(!Yn(t)&&t.multi===!0){let o=this.records.get(n);o||(o=Pr(void 0,zs,!0),o.factory=()=>gc(o.multi),this.records.set(n,o)),n=t,o.multi.push(t)}this.records.set(n,r)}hydrate(t,n,r){let o=E(null);try{if(n.value===Iv)throw Rc(``);return n.value===zs&&(n.value=Iv,n.value=n.factory(void 0,r)),typeof n.value==`object`&&n.value&&dS(n.value)&&this._ngOnDestroyHooks.add(n.value),n.value}finally{E(o)}}injectableDefInScope(t){if(!t.providedIn)return!1;let n=we(t.providedIn);return typeof n==`string`?n===`any`||this.scopes.has(n):this.injectorDefTypes.has(n)}removeOnDestroy(t){let n=this._onDestroyHooks.indexOf(t);n!==-1&&this._onDestroyHooks.splice(n,1)}};function mc(e){let t=Vo(e),n=t!==null?t.factory:wn(e);if(n!==null)return n;if(e instanceof y)throw new m(-204,!1);if(e instanceof Function)return lS(e);throw new m(-204,!1)}function lS(e){if(e.length>0)throw new m(-204,!1);let n=YE(e);return n!==null?()=>n.factory(e):()=>new e}function uS(e){if(Hv(e))return Pr(void 0,e.useValue);return Pr(Bc(e),zs)}function Bc(e,t,n){let r;if(Yn(e)){let o=we(e);return wn(o)||mc(o)}else if(Hv(e))r=()=>we(e.useValue);else if(aS(e))r=()=>e.useFactory(...gc(e.deps||[]));else if(sS(e))r=(o,i)=>S(we(e.useExisting),i!==void 0&&i&8?8:void 0);else{let o=we(e&&(e.useClass||e.provide));if(cS(e))r=()=>new o(...gc(e.deps));else return wn(o)||mc(o)}return r}function Lo(e){if(e.destroyed)throw new m(-205,!1)}function Pr(e,t,n=!1){return{factory:e,value:t,multi:n?[]:void 0}}function cS(e){return!!e.deps}function dS(e){return e!==null&&typeof e==`object`&&typeof e.ngOnDestroy==`function`}function fS(e){return typeof e==`function`||typeof e==`object`&&e.ngMetadataName===`InjectionToken`}function vc(e,t){for(let n of e)Array.isArray(n)?vc(n,t):n&&_c(n)?vc(n.ɵproviders,t):t(n)}function de(e,t){let n;e instanceof Kn?(Lo(e),n=e):n=new hc(e);let o=Dt(n),i=Ae(void 0);try{return t()}finally{Dt(o),Ae(i)}}function $v(){return Ov()!==void 0||$s()!=null}var ft=0;var x=1;var I=2;var ae=3;var rt=4;var Ue=5;var Ur=6;var Hr=7;var ne=8;var Me=9;var pt=10;var V=11;var Vr=12;var Uc=13;var Cn=14;var He=15;var En=16;var Xn=17;var Et=18;var ht=19;var Hc=20;var qt=21;var ia=22;var Gt=23;var We=24;var Jn=25;var Ze=26;var Zo=27;var J=28;var zv=1;var Vc=6;var er=7;var Yo=8;var tr=9;var Q=10;function Yt(e){return Array.isArray(e)&&typeof e[zv]==`object`}function Te(e){return Array.isArray(e)&&e[zv]===!0}function $c(e){return(e.flags&4)!==0}function Kt(e){return e.componentOffset>-1}function $r(e){return(e.flags&1)===1}function St(e){return!!e.template}function zr(e){return(e[I]&512)!==0}function nr(e){return(e[I]&256)===256}var K=(function(e){return e[e.NONE=0]=`NONE`,e[e.HTML=1]=`HTML`,e[e.STYLE=2]=`STYLE`,e[e.SCRIPT=3]=`SCRIPT`,e[e.URL=4]=`URL`,e[e.RESOURCE_URL=5]=`RESOURCE_URL`,e[e.ATTRIBUTE_NO_BINDING=6]=`ATTRIBUTE_NO_BINDING`,e})(K||{});var Fo;var Fr=`svg`;var sa=`math`;var yc=``;var bv=`*`;var wc=()=>Object.create(null);function pS(){return Fo||(Fo=wc(),yn(K.HTML,void 0,[[`iframe`,[`srcdoc`]],[`*`,[`innerHTML`,`outerHTML`]]]),yn(K.STYLE,void 0,[[`*`,[`style`]]]),yn(K.URL,void 0,[[`*`,[`formAction`]],[`area`,[`href`]],[`a`,[`href`,`xlink:href`]],[`form`,[`action`]]]),yn(K.URL,sa,[[`*`,[`href`,`xlink:href`]]]),yn(K.RESOURCE_URL,void 0,[[`base`,[`href`]],[`embed`,[`src`]],[`frame`,[`src`]],[`iframe`,[`src`]],[`link`,[`href`]],[`object`,[`codebase`,`data`]]]),yn(K.URL,Fr,[[`a`,[`href`,`xlink:href`]]]),yn(K.ATTRIBUTE_NO_BINDING,Fr,[[`animate`,[`attributeName`,`values`,`to`,`from`]],[`set`,[`to`,`attributeName`]],[`animateMotion`,[`attributeName`]],[`animateTransform`,[`attributeName`]]]),yn(K.ATTRIBUTE_NO_BINDING,void 0,[[`unknown`,[`attributeName`,`values`,`to`,`from`,`sandbox`,`allow`,`allowFullscreen`,`referrerPolicy`,`csp`,`fetchPriority`,`credentialless`]],[`iframe`,[`sandbox`,`allow`,`allowFullscreen`,`referrerPolicy`,`csp`,`fetchPriority`,`credentialless`]]]),Fo)}function yn(e,t,n){let r=t??yc;for(let[o,i]of n){let s=o.toLowerCase();for(let a of i){let l=a.toLowerCase(),u=Fo[l]??=wc(),c=u[r]??=wc();c[s]=e}}}function qv(e,t,n){let o=pS()[t.toLowerCase()];if(!o)return K.NONE;let i=e.toLowerCase(),s;if(n){let a=o[n];a&&(s=a[i]??a[bv])}if(s===void 0){let a=o[yc];a&&(s=a[i]??a[bv])}if(s===void 0&&(!n||n===yc)){let a=o[Fr];a&&(s=a[i])}return s??K.NONE}function Ce(e){for(;Array.isArray(e);)e=e[ft];return e}function zc(e,t){return Ce(t[e])}function Ne(e,t){return Ce(t[e.index])}function aa(e,t){return e.data[t]}function Ko(e,t){return e[t]}function Qo(e,t,n,r){n>=e.data.length&&(e.data[n]=null,e.blueprint[n]=null),t[n]=r}function ot(e,t){let n=t[e];return Yt(n)?n:n[ft]}function Gv(e){return(e[I]&4)===4}function la(e){return(e[I]&128)===128}function Wv(e){return Te(e[ae])}function it(e,t){return t==null?null:e[t]}function qc(e){e[Xn]=0}function Gc(e){e[I]&1024||(e[I]|=1024,la(e)&&rr(e))}function Zv(e,t){for(;e>0;)t=t[Cn],e--;return t}function Xo(e){return!!(e[I]&9216||e[We]?.dirty)}function ua(e){e[pt].changeDetectionScheduler?.notify(8),e[I]&64&&(e[I]|=1024),Xo(e)&&rr(e)}function rr(e){e[pt].changeDetectionScheduler?.notify(0);let t=Wt(e);for(;t!==null&&!(t[I]&8192||(t[I]|=8192,!la(t)));)t=Wt(t)}function ca(e,t){if(nr(e))throw new m(911,!1);e[qt]===null&&(e[qt]=[]),e[qt].push(t)}function Yv(e,t){if(e[qt]===null)return;let n=e[qt].indexOf(t);n!==-1&&e[qt].splice(n,1)}function Wt(e){let t=e[ae];return Te(t)?t[ae]:t}function Wc(e){return e[Hr]??=[]}function Zc(e){return e.cleanup??=[]}function Kv(e,t,n,r){let o=Wc(t);o.push(n),e.firstCreatePass&&Zc(e).push(r,o.length-1)}var k={lFrame:cy(null),bindingsEnabled:!0,skipHydrationRootTNode:null};var xc=!1;function Qv(){return k.lFrame.elementDepthCount}function Xv(){k.lFrame.elementDepthCount++}function Yc(){k.lFrame.elementDepthCount--}function da(){return k.bindingsEnabled}function Jv(){return k.skipHydrationRootTNode!==null}function Kc(e){return k.skipHydrationRootTNode===e}function Qc(){k.skipHydrationRootTNode=null}function C(){return k.lFrame.lView}function $(){return k.lFrame.tView}function ey(e){return k.lFrame.contextLView=e,e[ne]}function ty(e){return k.lFrame.contextLView=null,e}function re(){let e=Xc();for(;e!==null&&e.type===64;)e=e.parent;return e}function Xc(){return k.lFrame.currentTNode}function ny(){let e=k.lFrame,t=e.currentTNode;return e.isParent?t:t.parent}function or(e,t){let n=k.lFrame;n.currentTNode=e,n.isParent=t}function Jc(){return k.lFrame.isParent}function ry(){k.lFrame.isParent=!1}function ed(){return k.lFrame.contextLView}function td(){return xc}function Bo(e){let t=xc;return xc=e,t}function ir(){let e=k.lFrame,t=e.bindingRootIndex;return t===-1&&(t=e.bindingRootIndex=e.tView.bindingStartIndex),t}function fa(){return k.lFrame.bindingIndex}function oy(e){return k.lFrame.bindingIndex=e}function Sn(){return k.lFrame.bindingIndex++}function qr(e){let t=k.lFrame,n=t.bindingIndex;return t.bindingIndex=t.bindingIndex+e,n}function iy(){return k.lFrame.inI18n}function sy(e,t){let n=k.lFrame;n.bindingIndex=n.bindingRootIndex=e,pa(t)}function ay(){return k.lFrame.currentDirectiveIndex}function pa(e){k.lFrame.currentDirectiveIndex=e}function ly(e){let t=k.lFrame.currentDirectiveIndex;return t===-1?null:e[t]}function ha(){return k.lFrame.currentQueryIndex}function Jo(e){k.lFrame.currentQueryIndex=e}function hS(e){let t=e[x];return t.type===2?t.declTNode:t.type===1?e[Ue]:null}function nd(e,t,n){if(n&4){let o=t,i=e;for(;o=o.parent,o===null&&!(n&1);)if(o=hS(i),o===null||(i=i[Cn],o.type&10))break;if(o===null)return!1;t=o,e=i}let r=k.lFrame=uy();return r.currentTNode=t,r.lView=e,!0}function ga(e){let t=uy(),n=e[x];k.lFrame=t,t.currentTNode=n.firstChild,t.lView=e,t.tView=n,t.contextLView=e,t.bindingIndex=n.bindingStartIndex,t.inI18n=!1}function uy(){let e=k.lFrame,t=e===null?null:e.child;return t===null?cy(e):t}function cy(e){let t={currentTNode:null,isParent:!0,lView:null,tView:null,selectedIndex:-1,contextLView:null,elementDepthCount:0,currentNamespace:null,currentDirectiveIndex:-1,bindingRootIndex:-1,bindingIndex:-1,currentQueryIndex:0,parent:e,child:null,inI18n:!1};return e!==null&&(e.child=t),t}function dy(){let e=k.lFrame;return k.lFrame=e.parent,e.currentTNode=null,e.lView=null,e}var rd=dy;function ma(){let e=dy();e.isParent=!0,e.tView=null,e.selectedIndex=-1,e.contextLView=null,e.elementDepthCount=0,e.currentDirectiveIndex=-1,e.currentNamespace=null,e.bindingRootIndex=-1,e.bindingIndex=-1,e.currentQueryIndex=0}function fy(e){return(k.lFrame.contextLView=Zv(e,k.lFrame.contextLView))[ne]}function Ve(){return k.lFrame.selectedIndex}function In(e){k.lFrame.selectedIndex=e}function sr(){let e=k.lFrame;return aa(e.tView,e.selectedIndex)}function od(){return k.lFrame.currentNamespace}var py=!0;function va(){return py}function ei(e){py=e}function ya(){let e,t;return{promise:new Promise((r,o)=>{e=r,t=o}),resolve:e,reject:t}}function Dc(e,t=null,n=null,r){let o=id(e,t,n,r);return o.resolveInjectorInitializers(),o}function id(e,t=null,n=null,r,o=/* @__PURE__ */ new Set){return new Kn([n||be,Bv(e)],t||Wo(),null,o)}var xe=class e{static THROW_IF_NOT_FOUND=Wn;static NULL=new Lr;static create(t,n){if(Array.isArray(t))return Dc({name:``},n,t,``);{let r=t.name??``;return Dc({name:r},t.parent,t.providers,r)}}static ɵprov=b({token:e,providedIn:`any`,factory:()=>S(Pc)});static __NG_ELEMENT_ID__=-1};var Z=new y(``);var De=class{static __NG_ELEMENT_ID__=gS;static __NG_ENV_ID__=t=>t};var Ws=class extends De{_lView;constructor(t){super(),this._lView=t}get destroyed(){return nr(this._lView)}onDestroy(t){let n=this._lView;return ca(n,t),()=>Yv(n,t)}};function gS(){return new Ws(C())}var sd=!1;var hy=new y(``);var It=(()=>{class e{taskId=0;pendingTasks=/* @__PURE__ */ new Set;destroyed=!1;pendingTask=new ve(!1);debugTaskTracker=h(hy,{optional:!0});get hasPendingTasks(){return this.destroyed?!1:this.pendingTask.value}get hasPendingTasksObservable(){return this.destroyed?new N(n=>{n.next(!1),n.complete()}):this.pendingTask}add(){!this.hasPendingTasks&&!this.destroyed&&this.pendingTask.next(!0);let n=this.taskId++;return this.pendingTasks.add(n),this.debugTaskTracker?.add(n),n}has(n){return this.pendingTasks.has(n)}remove(n){this.pendingTasks.delete(n),this.debugTaskTracker?.remove(n),this.pendingTasks.size===0&&this.hasPendingTasks&&this.pendingTask.next(!1)}ngOnDestroy(){this.pendingTasks.clear(),this.hasPendingTasks&&this.pendingTask.next(!1),this.destroyed=!0,this.pendingTask.unsubscribe()}static ɵprov=b({token:e,providedIn:`root`,factory:()=>new e})}return e})();var Cc=class extends oe{__isAsync;destroyRef=void 0;pendingTasks=void 0;constructor(t=!1){super(),this.__isAsync=t,$v()&&(this.destroyRef=h(De,{optional:!0})??void 0,this.pendingTasks=h(It,{optional:!0})??void 0)}emit(t){let n=E(null);try{super.next(t)}finally{E(n)}}subscribe(t,n,r){let o=t,i=n||(()=>null),s=r;if(t&&typeof t==`object`){let l=t;o=l.next?.bind(l),i=l.error?.bind(l),s=l.complete?.bind(l)}this.__isAsync&&(i=this.wrapInTimeout(i),o&&(o=this.wrapInTimeout(o)),s&&(s=this.wrapInTimeout(s)));let a=super.subscribe({next:o,error:i,complete:s});return t instanceof he&&t.add(a),a}wrapInTimeout(t){return n=>{let r=this.pendingTasks?.add();setTimeout(()=>{try{t(n)}finally{r!==void 0&&this.pendingTasks?.remove(r)}})}}};var Ie=Cc;function Zs(...e){}function ad(e){let t,n;function r(){e=Zs;try{n!==void 0&&typeof cancelAnimationFrame==`function`&&cancelAnimationFrame(n),t!==void 0&&clearTimeout(t)}catch(o){}}return t=setTimeout(()=>{e(),r()}),typeof requestAnimationFrame==`function`&&(n=requestAnimationFrame(()=>{e(),r()})),()=>r()}function gy(e){return queueMicrotask(()=>e()),()=>{e=Zs}}var my=`isAngularZone`;var W=class e{hasPendingMacrotasks=!1;hasPendingMicrotasks=!1;isStable=!0;onUnstable=new Ie(!1);onMicrotaskEmpty=new Ie(!1);onStable=new Ie(!1);onError=new Ie(!1);constructor(t){let{enableLongStackTrace:n=!1,shouldCoalesceEventChangeDetection:r=!1,shouldCoalesceRunChangeDetection:o=!1,scheduleInRootZone:i=sd}=t;if(typeof Zone>`u`)throw new m(908,!1);Zone.assertZonePatched();let s=this;s._nesting=0,s._outer=s._inner=Zone.current,Zone.TaskTrackingZoneSpec&&(s._inner=s._inner.fork(new Zone.TaskTrackingZoneSpec)),n&&Zone.longStackTraceZoneSpec&&(s._inner=s._inner.fork(Zone.longStackTraceZoneSpec)),s.shouldCoalesceEventChangeDetection=!o&&r,s.shouldCoalesceRunChangeDetection=o,s.callbackScheduled=!1,s.scheduleInRootZone=i,yS(s)}static isInAngularZone(){return typeof Zone<`u`&&Zone.current.get(my)===!0}static assertInAngularZone(){if(!e.isInAngularZone())throw new m(909,!1)}static assertNotInAngularZone(){if(e.isInAngularZone())throw new m(909,!1)}run(t,n,r){return this._inner.run(t,n,r)}runTask(t,n,r,o){let i=this._inner,s=i.scheduleEventTask(`NgZoneEvent: `+o,t,mS,Zs,Zs);try{return i.runTask(s,n,r)}finally{i.cancelTask(s)}}runGuarded(t,n,r){return this._inner.runGuarded(t,n,r)}runOutsideAngular(t){return this._outer.run(t)}};var mS={};function ld(e){if(e._nesting==0&&!e.hasPendingMicrotasks&&!e.isStable)try{e._nesting++,e.onMicrotaskEmpty.emit(null)}finally{if(e._nesting--,!e.hasPendingMicrotasks)try{e.runOutsideAngular(()=>e.onStable.emit(null))}finally{e.isStable=!0}}}function vS(e){if(e.isCheckStableRunning||e.callbackScheduled)return;e.callbackScheduled=!0;function t(){ad(()=>{e.callbackScheduled=!1,Ec(e),e.isCheckStableRunning=!0,ld(e),e.isCheckStableRunning=!1})}e.scheduleInRootZone?Zone.root.run(()=>{t()}):e._outer.run(()=>{t()}),Ec(e)}function yS(e){let t=()=>{vS(e)};e._inner=e._inner.fork({name:`angular`,properties:{[my]:!0},onInvokeTask:(n,r,o,i,s,a)=>{if(wS(a))return n.invokeTask(o,i,s,a);try{return Mv(e),n.invokeTask(o,i,s,a)}finally{(e.shouldCoalesceEventChangeDetection&&i.type===`eventTask`||e.shouldCoalesceRunChangeDetection)&&t(),Tv(e)}},onInvoke:(n,r,o,i,s,a,l)=>{try{return Mv(e),n.invoke(o,i,s,a,l)}finally{e.shouldCoalesceRunChangeDetection&&!e.callbackScheduled&&!xS(a)&&t(),Tv(e)}},onHasTask:(n,r,o,i)=>{n.hasTask(o,i),r===o&&(i.change==`microTask`?(e._hasPendingMicrotasks=i.microTask,Ec(e),ld(e)):i.change==`macroTask`&&(e.hasPendingMacrotasks=i.macroTask))},onHandleError:(n,r,o,i)=>(n.handleError(o,i),e.runOutsideAngular(()=>e.onError.emit(i)),!1)})}function Ec(e){e._hasPendingMicrotasks||(e.shouldCoalesceEventChangeDetection||e.shouldCoalesceRunChangeDetection)&&e.callbackScheduled===!0?e.hasPendingMicrotasks=!0:e.hasPendingMicrotasks=!1}function Mv(e){e._nesting++,e.isStable&&(e.isStable=!1,e.onUnstable.emit(null))}function Tv(e){e._nesting--,ld(e)}var Uo=class{hasPendingMicrotasks=!1;hasPendingMacrotasks=!1;isStable=!0;onUnstable=new Ie;onMicrotaskEmpty=new Ie;onStable=new Ie;onError=new Ie;run(t,n,r){return t.apply(n,r)}runGuarded(t,n,r){return t.apply(n,r)}runOutsideAngular(t){return t()}runTask(t,n,r,o){return t.apply(n,r)}};function wS(e){return vy(e,`__ignore_ng_zone__`)}function xS(e){return vy(e,`__scheduler_tick__`)}function vy(e,t){return!Array.isArray(e)||e.length!==1?!1:e[0]?.data?.[t]===!0}var Je=class{_console=console;handleError(t){this._console.error(`ERROR`,t)}};function yy(e){return wy(e)?e:new Sc(e)}function wy(e){return e instanceof Error||typeof e==`object`&&e!==null&&typeof e.name==`string`&&typeof e.message==`string`}var Sc=class extends Error{constructor(t){super(String(t),{cause:t}),this.name=`ErrorBoundaryWrappedError`}};var $e=new y(``,{factory:()=>{let e=h(W),t=h(te),n;return r=>{e.runOutsideAngular(()=>{t.destroyed&&!n?setTimeout(()=>{throw r}):(n??=t.get(Je),n.handleError(r))})}}});var xy={provide:Zt,useValue:()=>{h(Je,{optional:!0})},multi:!0};var DS=new y(``,{factory:()=>{let e=h(Z).defaultView;if(!e)return;let t=h($e),n=i=>{t(i.reason),i.preventDefault()},r=i=>{i.error?t(i.error):t(new Error(i.message,{cause:i})),i.preventDefault()},o=()=>{e.addEventListener(`unhandledrejection`,n),e.addEventListener(`error`,r)};typeof Zone<`u`?Zone.root.run(o):o(),h(De).onDestroy(()=>{e.removeEventListener(`error`,r),e.removeEventListener(`unhandledrejection`,n)})}});function CS(){return nt([jv(()=>{h(DS)})])}function ee(e,t){let[n,r,o]=ic(e,t?.equal),i=n;i[se];return i.set=r,i.update=o,i.asReadonly=ti.bind(i),i}function ti(){let e=this[se];if(e.readonlyFn===void 0){let t=()=>this();t[se]=e,e.readonlyFn=t}return e.readonlyFn}var ni=new y(``,{factory:()=>ES});var ES=`ng`;var wa=new y(``);var ri=new y(``,{providedIn:`platform`,factory:()=>`unknown`});var oi=new y(``,{factory:()=>h(Z).body?.querySelector(`[ngCspNonce]`)?.getAttribute(`ngCspNonce`)||null});var ii=(()=>{class e{view;node;constructor(n,r){this.view=n,this.node=r}static __NG_ELEMENT_ID__=SS}return e})();function SS(){return new ii(C(),re())}var Ct=class{};var Gr=new y(``,{factory:()=>!0});var xa=new y(``);var Da=(()=>{class e{static ɵprov=b({token:e,providedIn:`root`,factory:()=>new Ic})}return e})();var Ic=class{dirtyEffectCount=0;queues=/* @__PURE__ */ new Map;add(t){this.enqueue(t),this.schedule(t)}schedule(t){t.dirty&&this.dirtyEffectCount++}remove(t){let n=t.zone,r=this.queues.get(n);r.has(t)&&(r.delete(t),t.dirty&&this.dirtyEffectCount--)}enqueue(t){let n=t.zone;this.queues.has(n)||this.queues.set(n,/* @__PURE__ */ new Set);let r=this.queues.get(n);r.has(t)||r.add(t)}flush(){for(;this.dirtyEffectCount>0;){let t=!1;for(let[n,r]of this.queues)n===null?t||=this.flushQueue(r):t||=n.run(()=>this.flushQueue(r));t||(this.dirtyEffectCount=0)}}flushQueue(t){let n=!1;for(let r of t)r.dirty&&(this.dirtyEffectCount--,n=!0,r.run());return n}};var Ys=class{constructor(t){this[se]=t}destroy(){this[se].destroy()}};function ud(e,t){let n=t?.injector??h(xe),r=t?.manualCleanup!==!0?n.get(De):null,o,i=n.get(ii,null,{optional:!0}),s=n.get(Ct);return i!==null?(o=Cy(i.view,s,e),r instanceof Ws&&r._lView===i.view&&(r=null)):o=MS(e,n.get(Da),s),o.injector=n,r!==null&&(o.onDestroyFns=[r.onDestroy(()=>o.destroy())]),new Ys(o)}var Dy=O(v({},sc),{cleanupFns:void 0,zone:null,onDestroyFns:null,run(){let e=Bo(!1);try{ac(this)}finally{Bo(e)}},cleanup(){if(!this.cleanupFns?.length)return;let e=E(null);try{for(;this.cleanupFns.length;)this.cleanupFns.pop()()}finally{this.cleanupFns=[],E(e)}}});var IS=O(v({},Dy),{consumerMarkedDirty(){this.scheduler.schedule(this),this.notifier.notify(12)},destroy(){if(Gn(this),this.onDestroyFns!==null)for(let e of this.onDestroyFns)e();this.cleanup(),this.scheduler.remove(this)}});var bS=O(v({},Dy),{consumerMarkedDirty(){this.view[I]|=8192,rr(this.view),this.notifier.notify(13)},destroy(){if(Gn(this),this.onDestroyFns!==null)for(let e of this.onDestroyFns)e();this.cleanup(),this.view[Gt]?.delete(this)}});function Cy(e,t,n){let r=Object.create(bS);return r.view=e,r.zone=typeof Zone<`u`?Zone.current:null,r.notifier=t,r.userFn=n,r.fn=Ey(r,n),e[Gt]??=/* @__PURE__ */ new Set,e[Gt].add(r),r.consumerMarkedDirty(r),r}function MS(e,t,n){let r=Object.create(IS);return r.userFn=e,r.fn=Ey(r,e),r.scheduler=t,r.notifier=n,r.zone=typeof Zone<`u`?Zone.current:null,r.scheduler.add(r),r.notifier.notify(12),r}function Ey(e,t){return()=>{t(n=>(e.cleanupFns??=[]).push(n))}}function si(e){return typeof e==`function`&&e[se]!==void 0}function Ca(e){return si(e)&&typeof e.set==`function`}var ai=(()=>{class e{internalPendingTasks=h(It);scheduler=h(Ct);errorHandler=h($e);add(){let n=this.internalPendingTasks.add();return()=>{this.internalPendingTasks.has(n)&&(this.scheduler.notify(11),this.internalPendingTasks.remove(n))}}run(n){let r=this.add();try{n().catch(this.errorHandler).finally(r)}catch(o){this.errorHandler(o),r()}}static ɵprov=b({token:e,providedIn:`root`,factory:()=>new e})}return e})();var ro=Symbol(`InputSignalNode#UNSET`);var rf=O(v({},Po),{transformFn:void 0,applyValueToInputSignal(e,t){zt(e,t)}});function Di(e){return{toString:e}.toString()}var L=(function(e){return e[e.TemplateCreateStart=0]=`TemplateCreateStart`,e[e.TemplateCreateEnd=1]=`TemplateCreateEnd`,e[e.TemplateUpdateStart=2]=`TemplateUpdateStart`,e[e.TemplateUpdateEnd=3]=`TemplateUpdateEnd`,e[e.LifecycleHookStart=4]=`LifecycleHookStart`,e[e.LifecycleHookEnd=5]=`LifecycleHookEnd`,e[e.OutputStart=6]=`OutputStart`,e[e.OutputEnd=7]=`OutputEnd`,e[e.BootstrapApplicationStart=8]=`BootstrapApplicationStart`,e[e.BootstrapApplicationEnd=9]=`BootstrapApplicationEnd`,e[e.BootstrapComponentStart=10]=`BootstrapComponentStart`,e[e.BootstrapComponentEnd=11]=`BootstrapComponentEnd`,e[e.ChangeDetectionStart=12]=`ChangeDetectionStart`,e[e.ChangeDetectionEnd=13]=`ChangeDetectionEnd`,e[e.ChangeDetectionSyncStart=14]=`ChangeDetectionSyncStart`,e[e.ChangeDetectionSyncEnd=15]=`ChangeDetectionSyncEnd`,e[e.AfterRenderHooksStart=16]=`AfterRenderHooksStart`,e[e.AfterRenderHooksEnd=17]=`AfterRenderHooksEnd`,e[e.ComponentStart=18]=`ComponentStart`,e[e.ComponentEnd=19]=`ComponentEnd`,e[e.DeferBlockStateStart=20]=`DeferBlockStateStart`,e[e.DeferBlockStateEnd=21]=`DeferBlockStateEnd`,e[e.DynamicComponentStart=22]=`DynamicComponentStart`,e[e.DynamicComponentEnd=23]=`DynamicComponentEnd`,e[e.HostBindingsUpdateStart=24]=`HostBindingsUpdateStart`,e[e.HostBindingsUpdateEnd=25]=`HostBindingsUpdateEnd`,e})(L||{});var ka=class{previousValue;currentValue;firstChange;constructor(t,n,r){this.previousValue=t,this.currentValue=n,this.firstChange=r}isFirstChange(){return this.firstChange}};function pw(e,t,n,r){t!==null?t.applyValueToInputSignal(t,r):e[n]=r}var hw=null;var Tn=(()=>{hw=Sy;let e=()=>Sy;return e.ngInherit=!0,e})();function jS(){return hw}function Sy(e){return e.type.prototype.ngOnChanges&&(e.setInput=US),BS}function BS(){let e=gw(this),t=e?.current;if(t){let n=e.previous;if(n===Dn)e.previous=t;else for(let r in t)n[r]=t[r];e.current=null,this.ngOnChanges(t)}}function US(e,t,n,r,o){let i=this.declaredInputs[r],s=gw(e)||HS(e,{previous:Dn,current:null}),a=s.current||(s.current={}),l=s.previous,u=l[i];a[i]=new ka(u&&u.currentValue,n,l===Dn),pw(e,t,o,n)}var Cd=`__ngSimpleChanges__`;function gw(e){return Object.hasOwn(e,Cd)&&e[Cd]||null}function HS(e,t){return e[Cd]=t}var Iy=[];var H=function(e,t=null,n){for(let r=0;r<Iy.length;r++){let o=Iy[r];o(e,t,n)}};function VS(e,t,n){let{ngOnChanges:r,ngOnInit:o,ngDoCheck:i}=t.type.prototype;if(r){let s=jS()(t);(n.preOrderHooks??=[]).push(e,s),(n.preOrderCheckHooks??=[]).push(e,s)}o&&(n.preOrderHooks??=[]).push(0-e,o),i&&((n.preOrderHooks??=[]).push(e,i),(n.preOrderCheckHooks??=[]).push(e,i))}function mw(e,t){for(let n=t.directiveStart,r=t.directiveEnd;n<r;n++){let{ngAfterContentInit:s,ngAfterContentChecked:a,ngAfterViewInit:l,ngAfterViewChecked:u,ngOnDestroy:c}=e.data[n].type.prototype;s&&(e.contentHooks??=[]).push(-n,s),a&&((e.contentHooks??=[]).push(n,a),(e.contentCheckHooks??=[]).push(n,a)),l&&(e.viewHooks??=[]).push(-n,l),u&&((e.viewHooks??=[]).push(n,u),(e.viewCheckHooks??=[]).push(n,u)),c!=null&&(e.destroyHooks??=[]).push(n,c)}}function Ma(e,t,n){vw(e,t,3,n)}function Ta(e,t,n,r){(e[I]&3)===n&&vw(e,t,n,r)}function cd(e,t){let n=e[I];(n&3)===t&&(n&=16383,n+=1,e[I]=n)}function vw(e,t,n,r){let o=r!==void 0?e[Xn]&65535:0,i=r??-1,s=t.length-1,a=0;for(let l=o;l<s;l++)if(typeof t[l+1]==`number`){if(a=t[l],r!=null&&a>=r)break}else t[l]<0&&(e[Xn]+=65536),(a<i||i==-1)&&($S(e,n,t,l),e[Xn]=(e[Xn]&4294901760)+l+2),l++}function by(e,t){H(L.LifecycleHookStart,e,t);let n=E(null);try{t.call(e)}finally{E(n),H(L.LifecycleHookEnd,e,t)}}function $S(e,t,n,r){let o=n[r]<0,i=n[r+1],a=e[o?-n[r]:n[r]];o?e[I]>>14<e[Xn]>>16&&(e[I]&3)===t&&(e[I]+=16384,by(a,i)):by(a,i)}var Yr=-1;var cr=class{factory;name;injectImpl;resolving=!1;canSeeViewProviders;multi;componentProviders;index;providerFactory;constructor(t,n,r,o){this.factory=t,this.name=o,this.canSeeViewProviders=n,this.injectImpl=r}};function zS(e){return(e.flags&8)!==0}function qS(e){return(e.flags&16)!==0}function GS(e,t,n){let r=0;for(;r<n.length;){let o=n[r];if(typeof o==`number`){if(o!==0)break;r++;let i=n[r++],s=n[r++],a=n[r++];e.setAttribute(t,s,a,i)}else{let i=o,s=n[++r];WS(i)?e.setProperty(t,i,s):e.setAttribute(t,i,s),r++}}return r}function yw(e){return e===3||e===4||e===6}function WS(e){return e.charCodeAt(0)===64}function Qr(e,t){if(!(t===null||t.length===0))if(e===null||e.length===0)e=t.slice();else{let n=-1;for(let r=0;r<t.length;r++){let o=t[r];typeof o==`number`?n=o:n===0||(n===-1||n===2?My(e,n,o,null,t[++r]):My(e,n,o,null,null))}}return e}function My(e,t,n,r,o){let i=0,s=e.length;if(t===-1)s=-1;else for(;i<e.length;){let a=e[i++];if(typeof a==`number`){if(a===t){s=-1;break}else if(a>t){s=i-1;break}}}for(;i<e.length;){let a=e[i];if(typeof a==`number`)break;if(a===n){o!==null&&(e[i+1]=o);return}i++,o!==null&&i++}s!==-1&&(e.splice(s,0,t),i=s+1),e.splice(i++,0,n),o!==null&&e.splice(i++,0,o)}function ww(e){return e!==Yr}function Oa(e){return e&32767}function ZS(e){return e>>16}function Pa(e,t){let n=ZS(e),r=t;for(;n>0;)r=r[Cn],n--;return r}var Ed=!0;function La(e){let t=Ed;return Ed=e,t}var xw=255;var Dw=5;var KS=0;var bt={};function QS(e,t,n){let r;typeof n==`string`?r=n.charCodeAt(0)||0:Object.hasOwn(n,Qn)&&(r=n[Qn]),r??=n[Qn]=KS++;let o=r&xw,i=1<<o;t.data[e+(o>>Dw)]|=i}function Fa(e,t){let n=Cw(e,t);if(n!==-1)return n;let r=t[x];r.firstCreatePass&&(e.injectorIndex=t.length,dd(r.data,e),dd(t,null),dd(r.blueprint,null));let o=of(e,t),i=e.injectorIndex;if(ww(o)){let s=Oa(o),a=Pa(o,t),l=a[x].data;for(let u=0;u<8;u++)t[i+u]=a[s+u]|l[s+u]}return t[i+8]=o,i}function dd(e,t){e.push(0,0,0,0,0,0,0,0,t)}function Cw(e,t){return e.injectorIndex===-1||e.parent&&e.parent.injectorIndex===e.injectorIndex||t[e.injectorIndex+8]===null?-1:e.injectorIndex}function of(e,t){if(e.parent&&e.parent.injectorIndex!==-1)return e.parent.injectorIndex;let n=0,r=null,o=t;for(;o!==null;){if(r=Tw(o),r===null)return Yr;if(n++,o=o[Cn],r.injectorIndex!==-1)return r.injectorIndex|n<<16}return Yr}function Sd(e,t,n){QS(e,t,n)}function XS(e,t){if(t===`class`)return e.classes;if(t===`style`)return e.styles;let n=e.attrs;if(n){let r=n.length,o=0;for(;o<r;){let i=n[o];if(yw(i))break;if(i===0)o=o+2;else if(typeof i==`number`)for(o++;o<r&&typeof n[o]==`string`;)o++;else{if(i===t)return n[o+1];o=o+2}}}return null}function Ew(e,t,n){if(n&8||e!==void 0)return e;ta(t,`NodeInjector`)}function Sw(e,t,n,r){if(n&8&&r===void 0&&(r=null),(n&3)===0){let o=e[Me],i=Ae(void 0);try{return o?o.get(t,r,n&8):kc(t,r,n&8)}finally{Ae(i)}}return Ew(r,t,n)}function Iw(e,t,n,r=0,o){if(e!==null){if(t[I]&2048&&!(r&2)){let s=nI(e,t,n,r,bt);if(s!==bt)return s}let i=bw(e,t,n,r,bt);if(i!==bt)return i}return Sw(t,n,r,o)}function bw(e,t,n,r,o){let i=eI(n);if(typeof i==`function`){if(!nd(t,e,r))return r&1?Ew(o,n,r):Sw(t,n,r,o);try{let s;if(s=i(r),s==null&&!(r&8))ta(n);else return s}finally{rd()}}else if(typeof i==`number`){let s=null,a=Cw(e,t),l=Yr,u=r&1?t[He][Ue]:null;for((a===-1||r&4)&&(l=a===-1?of(e,t):t[a+8],l===Yr||!_y(r,!1)?a=-1:(s=t[x],a=Oa(l),t=Pa(l,t)));a!==-1;){let c=t[x];if(Ty(i,a,c.data)){let d=JS(a,t,n,s,r,u);if(d!==bt)return d}l=t[a+8],l!==Yr&&_y(r,t[x].data[a+8]===u)&&Ty(i,a,t)?(s=c,a=Oa(l),t=Pa(l,t)):a=-1}}return o}function JS(e,t,n,r,o,i){let s=t[x],a=s.data[e+8],c=_a(a,s,n,r==null?Kt(a)&&Ed:r!=s&&(a.type&3)!==0,o&1&&i===a);return c!==null?di(t,s,c,a,o):bt}function _a(e,t,n,r,o){let i=e.providerIndexes,s=t.data,a=i&1048575,l=e.directiveStart,u=e.directiveEnd,c=i>>20,d=r?a:a+c,f=o?a+c:u;for(let p=d;p<f;p++){let g=s[p];if(p<l&&n===g||p>=l&&g.type===n)return p}if(o){let p=s[l];if(p&&St(p)&&p.type===n)return l}return null}function di(e,t,n,r,o){let i=e[n],s=t.data;if(i instanceof cr){let a=i;if(a.resolving)throw Rc(``);let l=La(a.canSeeViewProviders);a.resolving=!0;s[n].type||s[n];let d=a.injectImpl?Ae(a.injectImpl):null;nd(e,r,0);try{i=e[n]=a.factory(void 0,o,s,e,r),t.firstCreatePass&&n>=r.directiveStart&&VS(n,s[n],t)}finally{d!==null&&Ae(d),La(l),a.resolving=!1,rd()}}return i}function eI(e){if(typeof e==`string`)return e.charCodeAt(0)||0;let t=Object.hasOwn(e,Qn)?e[Qn]:void 0;return typeof t==`number`?t>=0?t&xw:tI:t}function Ty(e,t,n){let r=1<<e;return!!(n[t+(e>>Dw)]&r)}function _y(e,t){return!(e&2)&&!(e&1&&t)}var Qt=class{_tNode;_lView;constructor(t,n){this._tNode=t,this._lView=n}get(t,n,r){return Iw(this._tNode,this._lView,t,Zn(r),n)}};function tI(){return new Qt(re(),C())}function Mw(e){return Di(()=>{let t=e.prototype.constructor,n=t[jo]||Id(t),r=Object.prototype,o=Object.getPrototypeOf(e.prototype).constructor;for(;o&&o!==r;){let i=o[jo]||Id(o);if(i&&i!==n)return i;o=Object.getPrototypeOf(o)}return i=>new i})}function Id(e){return Mc(e)?()=>{let t=Id(we(e));return t&&t()}:wn(e)}function nI(e,t,n,r,o){let i=e,s=t;for(;i!==null&&s!==null&&s[I]&2048&&!zr(s);){let a=bw(i,s,n,r|2,bt);if(a!==bt)return a;r&=-5;let l=i.parent;if(!l){let u=s[Hc];if(u){let c=u.get(n,bt,r);if(c!==bt)return c}l=Tw(s),s=s[Cn]}i=l}return o}function Tw(e){let t=e[x],n=t.type;return n===2?t.declTNode:n===1?e[Ue]:null}function Ci(e){return XS(re(),e)}function z(e){return{token:e.token,providedIn:e.autoProvided===!1?null:`root`,factory:e.factory,value:void 0}}function rI(){return oo(re(),C())}function oo(e,t){return new Tt(Ne(e,t))}var Tt=(()=>{class e{nativeElement;constructor(n){this.nativeElement=n}static __NG_ELEMENT_ID__=rI}return e})();function _w(e){return e instanceof Tt?e.nativeElement:e}function oI(){return this._results[Symbol.iterator]()}var ja=class{_emitDistinctChangesOnly;dirty=!0;_onDirty=void 0;_results=[];_changesDetected=!1;_changes=void 0;length=0;first=void 0;last=void 0;get changes(){return this._changes??=new oe}constructor(t=!1){this._emitDistinctChangesOnly=t}get(t){return this._results[t]}map(t){return this._results.map(t)}filter(t){return this._results.filter(t)}find(t){return this._results.find(t)}reduce(t,n){return this._results.reduce(t,n)}forEach(t){this._results.forEach(t)}some(t){return this._results.some(t)}toArray(){return this._results.slice()}toString(){return this._results.toString()}reset(t,n){this.dirty=!1;let r=Lv(t);(this._changesDetected=!Pv(this._results,r,n))&&(this._results=r,this.length=r.length,this.last=r[this.length-1],this.first=r[0])}notifyOnChanges(){this._changes!==void 0&&(this._changesDetected||!this._emitDistinctChangesOnly)&&this._changes.next(this)}onDirty(t){this._onDirty=t}setDirty(){this.dirty=!0,this._onDirty?.()}destroy(){this._changes!==void 0&&(this._changes.complete(),this._changes.unsubscribe())}[Symbol.iterator]=oI};function Aw(e){return(e.flags&128)===128}var sf=(function(e){return e[e.OnPush=0]=`OnPush`,e[e.Eager=1]=`Eager`,e[e.Default=1]=`Default`,e})(sf||{});var Nw=/* @__PURE__ */ new Map;var iI=0;function sI(){return iI++}function aI(e){Nw.set(e[ht],e)}function bd(e){Nw.delete(e[ht])}var Ay=`__ngContext__`;function Xr(e,t){Yt(t)?(e[Ay]=t[ht],aI(t)):e[Ay]=t}function Rw(e){return Ow(e[Vr])}function kw(e){return Ow(e[rt])}function Ow(e){for(;e!==null&&!Te(e);)e=e[rt];return e}var Md;function af(e){Md=e}function lf(){if(Md!==void 0)return Md;if(typeof document<`u`)return document;throw new m(210,!1)}var Pw=`r`;var Lw=`di`;var uf=new y(``);var Fw=!1;var jw=new y(``,{factory:()=>Fw});var Ny=/* @__PURE__ */ new WeakMap;function lI(e,t){if(e==null||typeof e!=`object`)return;let n=Ny.get(e);n||(n=/* @__PURE__ */ new WeakSet,Ny.set(e,n)),n.add(t)}function cf(e){return(e.flags&32)===32}var dI=()=>null;function Bw(e,t,n=!1){return dI(e,t,n)}function Uw(e,t){let n=e.contentQueries;if(n!==null){let r=E(null);try{for(let o=0;o<n.length;o+=2){let i=n[o],s=n[o+1];if(s!==-1){let a=e.data[s];Jo(i),a.contentQueries(2,t[s],s)}}}finally{E(r)}}}function Td(e,t,n){Jo(0);let r=E(null);try{t(e,n)}finally{E(r)}}function df(e,t,n){if($c(t)){let r=E(null);try{let o=t.directiveStart,i=t.directiveEnd;for(let s=o;s<i;s++){let a=e.data[s];if(a.contentQueries){let l=n[s];a.contentQueries(1,l,s)}}}finally{E(r)}}}var vt=(function(e){return e[e.Emulated=0]=`Emulated`,e[e.None=2]=`None`,e[e.ShadowDom=3]=`ShadowDom`,e[e.ExperimentalIsolatedShadowDom=4]=`ExperimentalIsolatedShadowDom`,e})(vt||{});var Xt=class{changingThisBreaksApplicationSecurity;constructor(t){this.changingThisBreaksApplicationSecurity=t}toString(){return`SafeValue must use [property]=binding: ${this.changingThisBreaksApplicationSecurity}`}};var _d=class extends Xt{getTypeName(){return`HTML`}};var Ad=class extends Xt{getTypeName(){return`Style`}};var Nd=class extends Xt{getTypeName(){return`Script`}};var Rd=class extends Xt{getTypeName(){return`URL`}};var kd=class extends Xt{getTypeName(){return`ResourceURL`}};function Re(e){return e instanceof Xt?e.changingThisBreaksApplicationSecurity:e}function _t(e,t){let n=Hw(e);if(n!=null&&n!==t){if(n===`ResourceURL`&&t===`URL`)return!0;throw new Error(`Required a safe ${t}, got a ${n} (see ${bc})`)}return n===t}function Hw(e){return e instanceof Xt&&e.getTypeName()||null}function ff(e){return new _d(e)}function pf(e){return new Ad(e)}function hf(e){return new Nd(e)}function gf(e){return new Rd(e)}function mf(e){return new kd(e)}var fI={"http://www.w3.org/2000/svg":Fr,"http://www.w3.org/1998/Math/MathML":sa};var Ea;function pI(){if(Ea===void 0&&(Ea=null,tt.trustedTypes))try{Ea=tt.trustedTypes.createPolicy(`angular`,{createHTML:e=>e,createScript:e=>e,createScriptURL:e=>e})}catch(e){}return Ea}function tl(e){return pI()?.createHTML(e)||e}var Sa;function Vw(){if(Sa===void 0&&(Sa=null,tt.trustedTypes))try{Sa=tt.trustedTypes.createPolicy(`angular#unsafe-bypass`,{createHTML:e=>e,createScript:e=>e,createScriptURL:e=>e})}catch(e){}return Sa}function Ry(e){return Vw()?.createHTML(e)||e}function fd(e){return Vw()?.createScriptURL(e)||e}function hI(e){let t=new Pd(e);return gI()?new Od(t):t}var Od=class{inertDocumentHelper;constructor(t){this.inertDocumentHelper=t}getInertBodyElement(t){t=`<body><remove></remove>`+t;try{let n=new window.DOMParser().parseFromString(tl(t),`text/html`).body;return n===null?this.inertDocumentHelper.getInertBodyElement(t):(n.firstChild?.remove(),n)}catch(n){return null}}};var Pd=class{inertDocument;constructor(t){this.inertDocument=t.implementation.createHTMLDocument(`sanitization-inert`)}getInertBodyElement(t){let n=this.inertDocument.createElement(`template`);return n.innerHTML=tl(t),n}};function gI(){try{return!!new window.DOMParser().parseFromString(tl(``),`text/html`)}catch(e){return!1}}var mI=/^(?!javascript:)(?:[a-z0-9+.-]+:|[^&:\/?#]*(?:[\/?#]|$))/i;function Ei(e){return e=String(e),e.match(mI)?e:`unsafe:`+e}function en(e){let t=Object.create(null);for(let n of e.split(`,`))t[n]=!0;return t}function Si(...e){let t=Object.create(null);for(let n of e)for(let r in n)Object.hasOwn(n,r)&&(t[r]=!0);return t}var $w=en(`area,br,col,hr,img,wbr`);var zw=en(`colgroup,dd,dt,li,p,tbody,td,tfoot,th,thead,tr`);var qw=en(`rp,rt`);var vI=Si(qw,zw);var ky=Si($w,Si(zw,en(`address,article,aside,blockquote,caption,center,del,details,dialog,dir,div,dl,figure,figcaption,footer,h1,h2,h3,h4,h5,h6,header,hgroup,hr,ins,main,map,menu,nav,ol,pre,section,summary,table,ul`)),Si(qw,en(`a,abbr,acronym,audio,b,bdi,bdo,big,br,cite,code,del,dfn,em,font,i,img,ins,kbd,label,map,mark,picture,q,ruby,rp,rt,s,samp,small,source,span,strike,strong,sub,sup,time,track,tt,u,var,video`)),vI);var Gw=en(`background,cite,href,itemtype,longdesc,poster,src,xlink:href`);var CI=Si(Gw,en(`abbr,accesskey,align,alt,autoplay,axis,bgcolor,border,cellpadding,cellspacing,class,clear,color,cols,colspan,compact,controls,coords,datetime,default,dir,download,face,headers,height,hidden,hreflang,hspace,ismap,itemscope,itemprop,kind,label,lang,language,loop,media,muted,nohref,nowrap,open,preload,rel,rev,role,rows,rowspan,rules,scope,scrolling,shape,size,sizes,span,srclang,srcset,start,summary,tabindex,target,title,translate,type,usemap,valign,value,vspace,width`),en(`aria-activedescendant,aria-atomic,aria-autocomplete,aria-busy,aria-checked,aria-colcount,aria-colindex,aria-colspan,aria-controls,aria-current,aria-describedby,aria-details,aria-disabled,aria-dropeffect,aria-errormessage,aria-expanded,aria-flowto,aria-grabbed,aria-haspopup,aria-hidden,aria-invalid,aria-keyshortcuts,aria-label,aria-labelledby,aria-level,aria-live,aria-modal,aria-multiline,aria-multiselectable,aria-orientation,aria-owns,aria-placeholder,aria-posinset,aria-pressed,aria-readonly,aria-relevant,aria-required,aria-roledescription,aria-rowcount,aria-rowindex,aria-rowspan,aria-selected,aria-setsize,aria-sort,aria-valuemax,aria-valuemin,aria-valuenow,aria-valuetext`));var EI=en(`script,style,template`);var Ld=class{sanitizedSomething=!1;buf=[];sanitizeChildren(t){let n=t.firstChild,r=!0,o=[];for(;n;){if(n.nodeType===Node.ELEMENT_NODE?r=this.startElement(n):n.nodeType===Node.TEXT_NODE?this.chars(n.nodeValue):this.sanitizedSomething=!0,r&&n.firstChild){o.push(n),n=bI(n);continue}for(;n;){n.nodeType===Node.ELEMENT_NODE&&this.endElement(n);let i=II(n);if(i){n=i;break}n=o.pop()}}return this.buf.join(``)}startElement(t){let n=Oy(t).toLowerCase();if(!Object.hasOwn(ky,n))return this.sanitizedSomething=!0,!Object.hasOwn(EI,n);this.buf.push(`<`),this.buf.push(n);let r=t.attributes;for(let o=0;o<r.length;o++){let i=r.item(o),s=i.name,a=s.toLowerCase();if(!Object.hasOwn(CI,a)){this.sanitizedSomething=!0;continue}let l=i.value;Gw[a]&&(l=Ei(l)),this.buf.push(` `,s,`="`,Py(l),`"`)}return this.buf.push(`>`),!0}endElement(t){let n=Oy(t).toLowerCase();Object.hasOwn(ky,n)&&!Object.hasOwn($w,n)&&(this.buf.push(`</`),this.buf.push(n),this.buf.push(`>`))}chars(t){this.buf.push(Py(t))}};function SI(e,t){return(e.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY)!==Node.DOCUMENT_POSITION_CONTAINED_BY}function II(e){let t=e.nextSibling;if(t&&e!==t.previousSibling)throw Ww(t);return t}function bI(e){let t=e.firstChild;if(t&&SI(e,t))throw Ww(t);return t}function Oy(e){let t=e.nodeName;return typeof t==`string`?t:`FORM`}function Ww(e){return/* @__PURE__ */ new Error(`Failed to sanitize html because the element is clobbered: ${e.outerHTML}`)}var MI=/[\uD800-\uDBFF][\uDC00-\uDFFF]/g;var TI=/([^\#-~ |!])/g;function Py(e){return e.replace(/&/g,`&amp;`).replace(MI,function(t){let n=t.charCodeAt(0),r=t.charCodeAt(1);return`&#`+((n-55296)*1024+(r-56320)+65536)+`;`}).replace(TI,function(t){return`&#`+t.charCodeAt(0)+`;`}).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}var Ia;function nl(e,t){let n=null;try{Ia=Ia||hI(e);let r=t?String(t):``;n=Ia.getInertBodyElement(r);let o=5,i=r;do{if(o===0)throw new Error(`Failed to sanitize html because the input is unstable`);o--,r=i,i=n.innerHTML,Ly(n),n=null,n=Ia.getInertBodyElement(r)}while(r!==i);return tl(new Ld().sanitizeChildren(Zw(n)||n))}finally{n&&Ly(n)}}function Ly(e){let t=Zw(e)||e;for(;t.firstChild;)t.firstChild.remove()}function Zw(e){return`content`in e&&_I(e)?e.content:null}function _I(e){return e.nodeType===Node.ELEMENT_NODE&&e.nodeName===`TEMPLATE`}var AI=/(^-?|--!?)>|<(?=!--|!-$)/g;var NI=/(<|>)/g;var RI=`​$1​`;function kI(e){return e.replace(AI,t=>t.replace(NI,RI))}function OI(e,t){return e.createText(t)}function PI(e,t,n){e.setValue(t,n)}function LI(e,t){return e.createComment(kI(t))}function Yw(e,t,n){return e.createElement(t,n)}function lr(e,t,n,r,o){e.insertBefore(t,n,r,o)}function Kw(e,t,n){e.appendChild(t,n)}function Fy(e,t,n,r,o){r!==null?lr(e,t,n,r,o):Kw(e,t,n)}function Qw(e,t,n,r){e.removeChild(null,t,n,r)}function FI(e,t,n,r,o,i,s){if(i==null)s?.(i,r||``,o),e.removeAttribute(t,o,n);else{let a=s==null?Be(i):s(i,r||``,o);e.setAttribute(t,o,a,n)}}function jI(e,t,n){e.setAttribute(t,`style`,n)}function BI(e,t,n){n===``?e.removeAttribute(t,`class`):e.setAttribute(t,`class`,n)}function Xw(e,t,n){let{mergedAttrs:r,classes:o,styles:i}=n;r!==null&&GS(e,t,r),o!==null&&BI(e,t,o),i!==null&&jI(e,t,i)}function UI(e,t=!0){if(e[0]!=`:`)return[null,e];let n=e.indexOf(`:`,1);if(n===-1){if(t)throw new Error(`Unsupported format "${e}" expecting ":namespace:name"`);return[null,e]}return[e.slice(1,n),e.slice(n+1)]}function vf(e,t,n){if(t!==void 0&&n!==void 0&&tx(t,n)!==K.HTML)return e;let r=wf();return r?Ry(r.sanitize(K.HTML,e)||``):_t(e,`HTML`)?Ry(Re(e)):nl(lf(),Be(e))}function Jw(e){let t=wf();return t?t.sanitize(K.URL,e)||``:_t(e,`URL`)?Re(e):Ei(Be(e))}function ex(e){let t=wf();if(t)return fd(t.sanitize(K.RESOURCE_URL,e)||``);if(e==null)return fd(``);if(_t(e,`ResourceURL`))return fd(Re(e));throw new m(-904,!1)}function HI(e,t){switch(tx(e,t)){case K.RESOURCE_URL:return ex;case K.URL:return Jw;default:return null}}function yf(e,t,n){return HI(t,n)?.(e)??e}function wf(){let e=C();return e&&e[pt].sanitizer}function tx(e,t){let[n,r]=VI(e);return qv(r,t,n)}function VI(e){e=e.toLowerCase();let t=UI(e,!1);if(t[0])return t;let r=Ve()===-1?null:sr(),o=r?.namespace;if(e===`#host`&&r?.type===2){let i=Ne(r,C());if(i.tagName&&(e=i.tagName.toLowerCase()),o==null){let s=i.namespaceURI;o=s&&fI[s]}}return[o,e]}function $I(e){return e.ownerDocument}function zI(e){return e instanceof Function?e():e}function qI(e,t,n){let r=e.length;for(;;){let o=e.indexOf(t,n);if(o===-1)return o;if(o===0||e.charCodeAt(o-1)<=32){let i=t.length;if(o+i===r||e.charCodeAt(o+i)<=32)return o}n=o+1}}var nx=`ng-template`;function GI(e,t,n,r){let o=0;if(r){for(;o<t.length&&typeof t[o]==`string`;o+=2)if(t[o]===`class`&&qI(t[o+1].toLowerCase(),n,0)!==-1)return!0}else if(xf(e))return!1;if(o=t.indexOf(1,o),o>-1){let i;for(;++o<t.length&&typeof(i=t[o])==`string`;)if(i.toLowerCase()===n)return!0}return!1}function xf(e){return e.type===4&&e.value!==nx}function WI(e,t,n){return t===(e.type===4&&!n?nx:e.value)}function ZI(e,t,n){let r=4,o=e.attrs,i=o!==null?QI(o):0,s=!1;for(let a=0;a<t.length;a++){let l=t[a];if(typeof l==`number`){if(!s&&!gt(r)&&!gt(l))return!1;if(s&&gt(l))continue;s=!1,r=l|r&1;continue}if(!s)if(r&4){if(r=2|r&1,l!==``&&!WI(e,l,n)||l===``&&t.length===1){if(gt(r))return!1;s=!0}}else if(r&8){if(o===null||!GI(e,o,l,n)){if(gt(r))return!1;s=!0}}else{let u=t[++a],c=YI(l,o,xf(e),n);if(c===-1){if(gt(r))return!1;s=!0;continue}if(u!==``){let d;if(c>i?d=``:d=o[c+1].toLowerCase(),r&2&&u!==d){if(gt(r))return!1;s=!0}}}}return gt(r)||s}function gt(e){return(e&1)===0}function YI(e,t,n,r){if(t===null)return-1;let o=0;if(r||!n){let i=!1;for(;o<t.length;){let s=t[o];if(s===e)return o;if(s===3||s===6)i=!0;else if(s===1||s===2){let a=t[++o];for(;typeof a==`string`;)a=t[++o];continue}else{if(s===4)break;if(s===0){o+=4;continue}}o+=i?1:2}return-1}else return XI(t,e)}function KI(e,t,n=!1){for(let r=0;r<t.length;r++)if(ZI(e,t[r],n))return!0;return!1}function QI(e){for(let t=0;t<e.length;t++){let n=e[t];if(yw(n))return t}return e.length}function XI(e,t){let n=e.indexOf(4);if(n>-1)for(n++;n<e.length;){let r=e[n];if(typeof r==`number`)return-1;if(r===t)return n;n++}return-1}function jy(e,t){return e?`:not(`+t.trim()+`)`:t}function JI(e){let t=e[0],n=1,r=2,o=``,i=!1;for(;n<e.length;){let s=e[n];if(typeof s==`string`)if(r&2){let a=e[++n];o+=`[`+s+(a.length>0?`="`+a+`"`:``)+`]`}else r&8?o+=`.`+s:r&4&&(o+=` `+s);else o!==``&&!gt(s)&&(t+=jy(i,o),o=``),r=s,i=i||!gt(r);n++}return o!==``&&(t+=jy(i,o)),t}function eb(e){return e.map(JI).join(`,`)}function tb(e){let t=[],n=[],r=1,o=2;for(;r<e.length;){let i=e[r];if(typeof i==`string`)o===2?i!==``&&t.push(i,e[++r]):o===8&&n.push(i);else{if(!gt(o))break;o=i}r++}return n.length&&t.push(1,...n),t}var ge={};var Mt=(function(e){return e[e.Important=1]=`Important`,e[e.DashCase=2]=`DashCase`,e})(Mt||{});var nb;function Df(e,t){return nb(e,t)}var rx=new y(``,{factory:()=>!1});function Ba(e){if(!e)return 0;let t=e.toLowerCase().indexOf(`ms`)>-1?1:1e3;return parseFloat(e)*t}function ar(e,t){return e.getPropertyValue(t).split(`,`).map(r=>r.trim())}function rb(e){let t=ar(e,`transition-property`),n=ar(e,`transition-duration`),r=ar(e,`transition-delay`),o={propertyName:``,duration:0,animationName:void 0};for(let i=0;i<t.length;i++){let s=Ba(r[i])+Ba(n[i]);s>o.duration&&(o.propertyName=t[i],o.duration=s)}return o}function ob(e){let t=ar(e,`animation-name`),n=ar(e,`animation-delay`),r=ar(e,`animation-duration`),o=ar(e,`animation-iteration-count`),i={animationName:``,propertyName:void 0,duration:0};for(let s=0;s<t.length;s++){let a=Ba(n[s])+Ba(r[s]),l=o[s];a>i.duration&&l!==`infinite`&&(i.animationName=t[s],i.duration=a)}return i}function ox(e,t){return e!==void 0&&e.duration>t.duration}function ix(e){return(e.animationName!=null||e.propertyName!=null)&&e.duration>0}function sx(e){let t=e.effect?.getTiming();if(t===void 0)return;let n=typeof t.duration==`number`?t.duration:0,r=(t.delay??0)+n,o=e.playbackRate;return o!==void 0&&o!==0&&o!==1&&(r/=Math.abs(o)),r}function ib(e,t){let n=getComputedStyle(e),r=ob(n),o=rb(n),i=r.duration>o.duration?r:o;ox(t.get(e),i)||ix(i)&&t.set(e,i)}function ax(e,t,n){if(!n)return;let r=e.getAnimations();return r.length===0?ib(e,t):sb(e,t,r)}function sb(e,t,n){let r={animationName:void 0,propertyName:void 0,duration:0};for(let o of n){if(o.effect?.getTiming()?.iterations===1/0)continue;let s=sx(o)??0,a,l;o.animationName?l=o.animationName:a=o.transitionProperty,s>=r.duration&&(r={animationName:l,propertyName:a,duration:s})}ox(t.get(e),r)||ix(r)&&t.set(e,r)}var Jt=/* @__PURE__ */ new Set;var ab=!1;var lb=1;var Ii=typeof document<`u`&&typeof document?.documentElement?.getAnimations==`function`;function lx(e){return e[Me].get(rx,ab)}function ub(e,t,n){let r=Jr.get(e);if(r){for(let o of t)r.classList.push(o);for(let o of n)r.cleanupFns.push(o)}else Jr.set(e,{classList:t,cleanupFns:n})}function Cf(e){let t=Jr.get(e);if(t){for(let n of t.cleanupFns)n();Jr.delete(e)}ur.delete(e)}var Jr=/* @__PURE__ */ new WeakMap;var ur=/* @__PURE__ */ new WeakMap;var fi=/* @__PURE__ */ new WeakMap;function ux(e){return e?e[Cn]??e:null}var Wr=/* @__PURE__ */ new WeakSet;function By(e,t){let n=fi.get(e);if(n&&n.length>0){let r=n.findIndex(o=>o.el===t);r>-1&&n.splice(r,1)}n?.length===0&&fi.delete(e)}function cb(e,t,n){let r=fi.get(e);if(!r||r.length===0)return;let o=t.parentNode,i=t.previousSibling,s=ux(n);for(let a=r.length-1;a>=0;a--){let{el:l,declarationView:u}=r[a],c=l.parentNode;l===t?(r.splice(a,1),Wr.add(l),l.dispatchEvent(new CustomEvent(`animationend`,{detail:{cancel:!0}}))):i&&l===i?(r.splice(a,1),l.dispatchEvent(new CustomEvent(`animationend`,{detail:{cancel:!0}})),l.parentNode?.removeChild(l)):c&&o&&c!==o&&(s===null||u===null||s===u)&&(r.splice(a,1),l.dispatchEvent(new CustomEvent(`animationend`,{detail:{cancel:!0}})),l.parentNode?.removeChild(l))}}function cx(e,t,n){let r=ux(n),o=fi.get(e);o?o.some(i=>i.el===t)||o.push({el:t,declarationView:r}):fi.set(e,[{el:t,declarationView:r}])}function Uy(e){let t=e[Ze]??={};return t.enter??=/* @__PURE__ */ new Map}function rl(e){let t=e[Ze]??={};return t.leave??=/* @__PURE__ */ new Map}function dx(e){let t=typeof e==`function`?e():e;for(;typeof t==`function`;)t=t();let n=Array.isArray(t)?t:null;return typeof t==`string`&&(n=t.trim().split(/\s+/).filter(r=>r)),n}function pi(e,t,n){for(let r of n)e.removeClass(t,r)}function fx(e,t,n){for(let r of n)e.addClass(t,r)}function db(e,t){if(!Ii)return;let n=Jr.get(e);n&&n.classList.length>0&&fb(e,n.classList)&&pi(t,e,n.classList),Cf(e)}function fb(e,t){for(let n of t)if(e.classList.contains(n))return!0;return!1}function hi(e){return e.composedPath?e.composedPath()[0]:e.target}function Ef(e,t){let n=ur.get(t);if(n===void 0)return!0;if(t!==hi(e))return!1;let r=e.animation;if(r){let o=sx(r);if(o!==void 0&&o+lb<n.duration)return!1}return n.animationName!==void 0?e.animationName===n.animationName:n.propertyName!==void 0?n.propertyName===`all`||e.propertyName===n.propertyName:!1}function px(e,t,n){let r=e.get(t.index)??{animateFns:[]};r.animateFns.push(n),e.set(t.index,r)}function Hy(e,t){if(e)for(let n of e)n();for(let n of t)n()}function Vy(e,t){let n=rl(e).get(t.index);n&&(n.resolvers=void 0)}var ol=(function(e){return e[e.CHANGE_DETECTION=0]=`CHANGE_DETECTION`,e[e.AFTER_NEXT_RENDER=1]=`AFTER_NEXT_RENDER`,e})(ol||{});var At=new y(``);var $y=/* @__PURE__ */ new Set;function ke(e){$y.has(e)||($y.add(e),performance?.mark?.(`mark_feature_usage`,{detail:{feature:e}}))}var Sf=(()=>{class e{impl=null;execute(){this.impl?.execute()}static ɵprov=b({token:e,providedIn:`root`,factory:()=>new e})}return e})();var hx=[0,1,2,3];var gx=(()=>{class e{ngZone=h(W);scheduler=h(Ct);errorHandler=h(Je,{optional:!0});sequences=/* @__PURE__ */ new Set;deferredRegistrations=/* @__PURE__ */ new Set;executing=!1;constructor(){h(At,{optional:!0})}execute(){let n=this.sequences.size>0;n&&H(L.AfterRenderHooksStart),this.executing=!0;for(let r of hx)for(let o of this.sequences)if(!(o.erroredOrDestroyed||!o.hooks[r]))try{o.pipelinedValue=this.ngZone.runOutsideAngular(()=>this.maybeTrace(()=>{let i=o.hooks[r];return i(o.pipelinedValue)},o.snapshot))}catch(i){o.erroredOrDestroyed=!0,this.errorHandler?.handleError(i)}this.executing=!1;for(let r of this.sequences)r.afterRun(),r.once&&(this.sequences.delete(r),r.destroy());for(let r of this.deferredRegistrations)this.sequences.add(r);this.deferredRegistrations.size>0&&this.scheduler.notify(7),this.deferredRegistrations.clear(),n&&H(L.AfterRenderHooksEnd)}register(n){let{view:r}=n;r!==void 0?((r[Jn]??=[]).push(n),rr(r),r[I]|=8192):this.addSequence(n)}addSequence(n){this.executing?this.deferredRegistrations.add(n):this.sequences.add(n),this.scheduler.notify(7)}unregister(n){this.executing&&this.sequences.has(n)?(n.erroredOrDestroyed=!0,n.pipelinedValue=void 0,n.once=!0):(this.sequences.delete(n),this.deferredRegistrations.delete(n))}maybeTrace(n,r){return r?r.run(ol.AFTER_NEXT_RENDER,n):n()}static ɵprov=b({token:e,providedIn:`root`,factory:()=>new e})}return e})();var Ua=class{impl;hooks;view;once;snapshot;erroredOrDestroyed=!1;pipelinedValue=void 0;unregisterOnDestroy;constructor(t,n,r,o,i,s=null){this.impl=t,this.hooks=n,this.view=r,this.once=o,this.snapshot=s,this.unregisterOnDestroy=i?.onDestroy(()=>this.destroy())}afterRun(){this.erroredOrDestroyed=!1,this.pipelinedValue=void 0,this.snapshot?.dispose(),this.snapshot=null}destroy(){this.impl.unregister(this),this.unregisterOnDestroy?.();let t=this.view?.[Jn];t&&(this.view[Jn]=t.filter(n=>n!==this))}};function bi(e,t){let n=t?.injector??h(xe);return ke(`NgAfterNextRender`),hb(e,n,t,!0)}function pb(e){return e instanceof Function?[void 0,void 0,e,void 0]:[e.earlyRead,e.write,e.mixedReadWrite,e.read]}function hb(e,t,n,r){let o=t.get(Sf);o.impl??=t.get(gx);let i=t.get(At,null,{optional:!0}),s=n?.manualCleanup!==!0?t.get(De):null,a=t.get(ii,null,{optional:!0}),l=new Ua(o.impl,pb(e),a?.view,r,s,i?.snapshot(null));return o.impl.register(l),l}var Mi=new y(``,{factory:()=>{let e=h(te),t=/* @__PURE__ */ new Set;return e.onDestroy(()=>t.clear()),{queue:t,isScheduled:!1,scheduler:null,injector:e}}});function mx(e,t,n,r){if(Array.isArray(n))for(let o of n)e.queue.add(o),r?.detachedLeaveAnimationFns?.push(o);else e.queue.add(n),r?.detachedLeaveAnimationFns?.push(n);e.scheduler&&e.scheduler(t)}function gb(e,t){if(Array.isArray(t))for(let n of t)e.queue.delete(n);else e.queue.delete(t)}function mb(e,t){let n=e.get(Mi);if(t.detachedLeaveAnimationFns){for(let r of t.detachedLeaveAnimationFns)n.queue.delete(r);t.detachedLeaveAnimationFns=void 0}}function vb(e){let t=e.get(Mi);t.isScheduled||(bi(()=>{t.isScheduled=!1;for(let n of t.queue)n();t.queue.clear()},{injector:t.injector}),t.isScheduled=!0)}function vx(e){let t=e.get(Mi);t.scheduler=vb,t.scheduler(e)}function yx(e,t){let n=e.get(Mi);for(let[r,o]of t)mx(n,e,o.animateFns)}var Ha=null;var If=null;function zy(e,t,n,r){Ha?.maybeQueueEnterAnimation(e,t,n,r)}function qy(e,t,n,r){Ha===null?r(!1):Ha.runLeaveAnimationsWithCallback(e,t,n,r)}function yb(e){If?.initViewDetachAnimations(e)}function wb(e){If?.clearViewDetachAnimations(e)}function wx(){Ha??={maybeQueueEnterAnimation:Db,runLeaveAnimationsWithCallback:Cb}}function xb(){If??={initViewDetachAnimations:xx,clearViewDetachAnimations:Cx}}function Db(e,t,n,r){let o=e?.[Ze]?.enter;t!==null&&o&&o.has(n.index)&&yx(r,o)}function Cb(e,t,n,r){let o;try{o=n.get(Mi)}catch(a){return r(!1)}let i=e?e[Ze]??={}:void 0;i?.enter?.has(t.index)&&gb(o,i.enter.get(t.index).animateFns);let s=Eb(e,t,i);if(s.size===0&&!(e?bf(e,t):!1))return r(!1);e&&Jt.add(e[ht]),mx(o,n,()=>Sb(e,t,i,s,r),i)}function Eb(e,t,n){let r=/* @__PURE__ */ new Map,o=n?.leave;if(o&&o.has(t.index)&&r.set(t.index,o.get(t.index)),e&&o)for(let[i,s]of o){if(r.has(i))continue;let l=e[x].data[i].parent;for(;l;){if(l===t){r.set(i,s);break}l=l.parent}}return r}function Sb(e,t,n,r,o){let i=[];if(n){if(n.leave)for(let[s]of r){if(!n.leave.has(s))continue;let a=n.leave.get(s);for(let l of a.animateFns){let{promise:u}=l();i.push(u)}}n.detachedLeaveAnimationFns=void 0}if(e&&Mf(e,t,i),i.length>0){let s=n||e?.[Ze];if(s){let a=s.running;a&&i.push(a),s.running=Promise.allSettled(i),Mb(e,s.running,o)}else Promise.allSettled(i).then(()=>{e&&Jt.delete(e[ht]),o(!0)})}else e&&Jt.delete(e[ht]),o(!1)}function bf(e,t){if(t.type&12){let r=e[t.index];if(Te(r))for(let o=Q;o<r.length;o++){let i=r[o];if(i[x].type===2&&Ib(i))return!0}}let n=t.child;for(;n;){if(bf(e,n))return!0;n=n.next}return!1}function Ib(e){let t=e[Ze];if(t?.leave&&t.leave.size>0)return!0;let n=e[x].firstChild;for(;n;){if(bf(e,n))return!0;n=n.next}return!1}function Mf(e,t,n){if(t.type&12){let o=e[t.index];if(Te(o))for(let i=Q;i<o.length;i++){let s=o[i];s[x].type===2&&bb(s,n)}}let r=t.child;for(;r;)Mf(e,r,n),r=r.next}function bb(e,t){let n=e[Ze];if(n&&n.leave)for(let o of n.leave.values())for(let i of o.animateFns){let{promise:s}=i();t.push(s)}let r=e[x].firstChild;for(;r;)Mf(e,r,t),r=r.next}function Mb(e,t,n){t.then(()=>{e[Ze]?.running===t&&(e[Ze].running=void 0,Jt.delete(e[ht])),n(!0)})}function xx(e){let t=e[Ze]??={};t.detachedLeaveAnimationFns=[];let n=e[x].firstChild;for(;n;)Dx(e,n),n=n.next}function Dx(e,t){if(t.type&12){let r=e[t.index];if(Te(r))for(let o=Q;o<r.length;o++){let i=r[o];i[x].type===2&&xx(i)}}let n=t.child;for(;n;)Dx(e,n),n=n.next}function Cx(e){let t=e[Ze];if(t&&t.detachedLeaveAnimationFns&&t.detachedLeaveAnimationFns.length>0){let r=e[Me];mb(r,t),Jt.delete(e[ht]),t.detachedLeaveAnimationFns=void 0}else t&&(t.detachedLeaveAnimationFns=void 0);let n=e[x].firstChild;for(;n;)Ex(e,n),n=n.next}function Ex(e,t){if(t.type&12){let r=e[t.index];if(Te(r))for(let o=Q;o<r.length;o++){let i=r[o];i[x].type===2&&Cx(i)}}let n=t.child;for(;n;)Ex(e,n),n=n.next}function Zr(e,t,n,r,o,i,s,a){if(o!=null){let l,u=!1;Te(o)?l=o:Yt(o)&&(u=!0,o=o[ft]);let c=Ce(o);e===0&&r!==null?(zy(a,r,i,n),s==null?Kw(t,r,c):lr(t,r,c,s||null,!0)):e===1&&r!==null?(lr(t,r,c,s||null,!0),cb(i,c,a),Wr.has(c)||zy(a,r,i,n)):e===2?(a?.[Ze]?.leave?.has(i.index)&&cx(i,c,a),Wr.delete(c),qy(a,i,n,d=>{if(Wr.has(c)){Wr.delete(c);return}Qw(t,c,u,d)})):e===3&&(Wr.delete(c),qy(a,i,n,()=>{t.destroyNode(c)})),l!=null&&Ub(t,e,n,l,i,r,s)}}function Tb(e,t){Sx(e,t),t[ft]=null,t[Ue]=null}function _b(e,t,n,r,o,i){r[ft]=o,r[Ue]=t,sl(e,r,n,1,o,i)}function Sx(e,t){t[pt].changeDetectionScheduler?.notify(9),sl(e,t,t[V],2,null,null)}function Ab(e){let t=e[Vr];if(!t)return pd(e[x],e);for(;t;){let n=null;if(Yt(t))n=t[Vr];else{let r=t[Q];r&&(n=r)}if(!n){for(;t&&!t[rt]&&t!==e;)Yt(t)&&pd(t[x],t),t=t[ae];t===null&&(t=e),Yt(t)&&pd(t[x],t),n=t&&t[rt]}t=n}}function Tf(e,t){let n=e[tr],r=n.indexOf(t);n.splice(r,1)}function il(e,t){if(nr(t))return;let n=t[V];n.destroyNode&&sl(e,t,n,3,null,null),Ab(t)}function pd(e,t){if(nr(t))return;let n=E(null);try{t[I]&=-129,t[I]|=256,t[We]&&Gn(t[We]),Rb(e,t),Nb(e,t),t[x].type===1&&t[V].destroy();let r=t[En];if(r!==null&&Te(t[ae])){r!==t[ae]&&Tf(r,t);let o=t[Et];o!==null&&o.detachView(e)}bd(t)}finally{E(n)}}function Nb(e,t){let n=e.cleanup,r=t[Hr];if(n!==null)for(let s=0;s<n.length-1;s+=2)if(typeof n[s]==`string`){let a=n[s+3];a>=0?r[a]():r[-a].unsubscribe(),s+=2}else{let a=r[n[s+1]];n[s].call(a)}r!==null&&(t[Hr]=null);let o=t[qt];if(o!==null){t[qt]=null;for(let s=0;s<o.length;s++){let a=o[s];a()}}let i=t[Gt];if(i!==null){t[Gt]=null;for(let s of i)s.destroy()}}function Rb(e,t){let n;if(e!=null&&(n=e.destroyHooks)!=null)for(let r=0;r<n.length;r+=2){let o=t[n[r]];if(!(o instanceof cr)){let i=n[r+1];if(Array.isArray(i))for(let s=0;s<i.length;s+=2){let a=o[i[s]],l=i[s+1];H(L.LifecycleHookStart,a,l);try{l.call(a)}finally{H(L.LifecycleHookEnd,a,l)}}else{H(L.LifecycleHookStart,o,i);try{i.call(o)}finally{H(L.LifecycleHookEnd,o,i)}}}}}function kb(e,t,n){if(t===null)throw new m(510,!1);return Ob(e,t.parent,n)}function Ob(e,t,n){let r=t;for(;r!==null&&r.type&168;)t=r,r=t.parent;if(r===null)return n[ft];if(Kt(r)){let{encapsulation:o}=e.data[r.directiveStart+r.componentOffset];if(o===vt.None||o===vt.Emulated)return null}return Ne(r,n)}function Pb(e,t,n){return Fb(e,t,n)}function Lb(e,t,n){return e.type&40?Ne(e,n):null}var Fb=Lb;function _f(e,t,n,r){let o=kb(e,r,t),i=t[V],a=Pb(r.parent||t[Ue],r,t);if(o!=null)if(Array.isArray(n))for(let l=0;l<n.length;l++)Fy(i,o,n[l],a,!1);else Fy(i,o,n,a,!1)}function ui(e,t){if(t!==null){let n=t.type;if(n&3)return Ne(t,e);if(n&4)return Fd(-1,e[t.index]);if(n&8){let r=t.child;if(r!==null)return ui(e,r);{let o=e[t.index];return Te(o)?Fd(-1,o):Ce(o)}}else{if(n&128)return ui(e,t.next);if(n&32)return Df(t,e)()||Ce(e[t.index]);{let r=Ix(e,t);if(r!==null){if(Array.isArray(r))return r[0];return ui(Wt(e[He]),r)}else return ui(e,t.next)}}}return null}function Ix(e,t){if(t!==null){let r=e[He][Ue],o=t.projection;return r.projection[o]}return null}function Fd(e,t){let n=Q+e+1;if(n<t.length){let r=t[n],o=r[x].firstChild;if(o!==null)return ui(r,o)}return t[er]}function Af(e,t,n,r,o,i,s){for(;n!=null;){let a=r[Me];if(n.type===128){n=n.next;continue}let l=r[n.index],u=n.type;if(s&&t===0&&(l&&Xr(Ce(l),r),n.flags|=2),!cf(n))if(u&8)Af(e,t,n.child,r,o,i,!1),Zr(t,e,a,o,l,n,i,r);else if(u&32){let c=Df(n,r),d;for(;d=c();)Zr(t,e,a,o,d,n,i,r);Zr(t,e,a,o,l,n,i,r)}else u&16?Bb(e,t,r,n,o,i):Zr(t,e,a,o,l,n,i,r);n=s?n.projectionNext:n.next}}function sl(e,t,n,r,o,i){e.type===3?jb(n,r,t,o,i):Af(n,r,e.firstChild,t,o,i,!1)}function jb(e,t,n,r,o){let s=n[x].firstChild,a=s.next,l=Ce(n[s.index]),u=Ce(n[a.index]),c=a.index+1,d=n[c];if(t===1||t===0)r!==null&&(d&&d.hasChildNodes()?lr(e,r,d,o,!0):(lr(e,r,l,o,!0),lr(e,r,u,o,!0)));else if(t===2){if(d||(d=document.createDocumentFragment(),n[c]=d),l&&l.parentNode===d)return;let f=l;for(;f!==null;){let p=f.nextSibling;if(d.appendChild(f),f===u)break;f=p}}}function Bb(e,t,n,r,o,i){let s=n[He],l=s[Ue].projection[r.projection];if(Array.isArray(l))for(let u=0;u<l.length;u++){let c=l[u];Zr(t,e,n[Me],o,c,r,i,n)}else{let u=l,c=s[ae];Aw(r)&&(u.flags|=128),Af(e,t,u,c,o,i,!0)}}function Ub(e,t,n,r,o,i,s){let a=r[er];if(a!==Ce(r)&&Zr(t,e,n,i,a,o,s),(r[I]&4)===0)for(let u=Q;u<r.length;u++){let c=r[u];sl(c[x],c,e,t,i,a)}}function Hb(e,t,n,r,o){if(t)o?e.addClass(n,r):e.removeClass(n,r);else{let i=r.indexOf(`-`)===-1?void 0:Mt.DashCase;o==null?e.removeStyle(n,r,i):(typeof o==`string`&&o.endsWith(`!important`)&&(o=o.slice(0,-10),i|=Mt.Important),e.setStyle(n,r,o,i))}}function Nf(e,t,n,r,o,i,s,a,l,u,c){let d=J+r,f=d+o,p=Vb(d,f),g=typeof u==`function`?u():u;return p[x]={type:e,blueprint:p,template:n,queries:null,viewQuery:a,declTNode:t,data:p.slice().fill(null,d),bindingStartIndex:d,expandoStartIndex:f,hostBindingOpCodes:null,firstCreatePass:!0,firstUpdatePass:!0,staticViewQueries:!1,staticContentQueries:!1,preOrderHooks:null,preOrderCheckHooks:null,contentHooks:null,contentCheckHooks:null,viewHooks:null,viewCheckHooks:null,destroyHooks:null,cleanup:null,contentQueries:null,components:null,directiveRegistry:typeof i==`function`?i():i,pipeRegistry:typeof s==`function`?s():s,firstChild:null,schemas:l,consts:g,incompleteFirstPass:!1,ssrId:c}}function Vb(e,t){let n=[];for(let r=0;r<t;r++)n.push(r<e?null:ge);return n}function $b(e){let t=e.tView;return t===null||t.incompleteFirstPass?e.tView=Nf(1,null,e.template,e.decls,e.vars,e.directiveDefs,e.pipeDefs,e.viewQuery,e.schemas,e.consts,e.id):t}function Rf(e,t,n,r,o,i,s,a,l,u,c){let d=t.blueprint.slice();return d[ft]=o,d[I]=r|1228,(u!==null||e&&e[I]&2048)&&(d[I]|=2048),qc(d),d[ae]=d[Cn]=e,d[ne]=n,d[pt]=s||e&&e[pt],d[V]=a||e&&e[V],d[Me]=l||e&&e[Me]||null,d[Ue]=i,d[ht]=sI(),d[Ur]=c,d[Hc]=u,d[He]=t.type==2?e[He]:d,d}function zb(e,t,n){let r=Ne(t,e),o=$b(n),i=e[pt].rendererFactory,s=kf(e,Rf(e,o,null,bx(n),r,t,null,i.createRenderer(r,n),null,null,null));return e[t.index]=s}function bx(e){let t=16;return e.signals?t=4096:e.onPush&&(t=64),t}function Mx(e,t,n,r){if(n===0)return-1;let o=t.length;for(let i=0;i<n;i++)t.push(r),e.blueprint.push(r),e.data.push(null);return o}function kf(e,t){return e[Vr]?e[Uc][rt]=t:e[Vr]=t,e[Uc]=t,t}function qb(e=1){Tx($(),C(),Ve()+e,!1)}function Tx(e,t,n,r){if(!r)if((t[I]&3)===3){let i=e.preOrderCheckHooks;i!==null&&Ma(t,i,n)}else{let i=e.preOrderHooks;i!==null&&Ta(t,i,0,n)}In(n)}var Ti=(function(e){return e[e.None=0]=`None`,e[e.SignalBased=1]=`SignalBased`,e[e.HasDecoratorInputTransform=2]=`HasDecoratorInputTransform`,e})(Ti||{});function dr(e,t,n,r){let o=E(null);try{let[i,s,a]=e.inputs[n],l=null;(s&Ti.SignalBased)!==0&&(l=t[i][se]),l!==null&&l.transformFn!==void 0?r=l.transformFn(r):a!==null&&(r=a.call(t,r)),e.setInput!==null?e.setInput(t,l,r,n,i):pw(t,l,i,r)}finally{E(o)}}function _x(e,t,n,r,o){let i=Ve(),s=r&2;try{In(-1),s&&t.length>J&&Tx(e,t,J,!1);H(s?L.TemplateUpdateStart:L.TemplateCreateStart,o,n),n(r,o)}finally{In(i);H(s?L.TemplateUpdateEnd:L.TemplateCreateEnd,o,n)}}function al(e,t,n){Qb(e,t,n),(n.flags&64)===64&&Xb(e,t,n)}function _i(e,t,n=Ne){let r=t.localNames;if(r!==null){let o=t.index+1;for(let i=0;i<r.length;i+=2){let s=r[i+1],a=s===-1?n(t,e):e[s];e[o++]=a}}}function Gb(e,t,n,r){let i=r.get(jw,Fw)||n===vt.ShadowDom||n===vt.ExperimentalIsolatedShadowDom;return e.selectRootElement(t,i)}function Yb(e){return e===`class`?`className`:e===`for`?`htmlFor`:e===`formaction`?`formAction`:e===`innerHtml`?`innerHTML`:e===`readonly`?`readOnly`:e===`tabindex`?`tabIndex`:e}function Ax(e,t,n,r,o,i){let s=t[x];if(Ff(e,s,t,n,r)){Kt(e)&&Kb(t,e.index);return}e.type&3&&(n=Yb(n)),Nx(e,t,n,r,o,i)}function Nx(e,t,n,r,o,i){if(e.type&3){let s=Ne(e,t);r=i!=null?i(r,e.value||``,n):r,r=Rx(n,s,r),o.setProperty(s,n,r)}else e.type&12}function Rx(e,t,n,r=!1){return e===`src`&&(t.tagName===`IMG`||t.tagName===`VIDEO`)?n==null?r?n:``:Re(n):n}function Kb(e,t){let n=ot(t,e);n[I]&16||(n[I]|=64)}function Qb(e,t,n){let r=n.directiveStart,o=n.directiveEnd;Kt(n)&&zb(t,n,e.data[r+n.componentOffset]),e.firstCreatePass||Fa(n,t);let i=n.initialInputs;for(let s=r;s<o;s++){let a=e.data[s],l=di(t,e,s,n);if(Xr(l,t),i!==null&&tM(t,s-r,l,a,n,i),St(a)){let u=ot(n.index,t);u[ne]=di(t,e,s,n)}}}function Xb(e,t,n){let r=n.directiveStart,o=n.directiveEnd,i=n.index,s=ay();try{In(i);for(let a=r;a<o;a++){let l=e.data[a],u=t[a];pa(a),(l.hostBindings!==null||l.hostVars!==0||l.hostAttrs!==null)&&Jb(l,u)}}finally{In(-1),pa(s)}}function Jb(e,t){e.hostBindings!==null&&e.hostBindings(1,t)}function Of(e,t){let n=e.directiveRegistry,r=null;if(n)for(let o=0;o<n.length;o++){let i=n[o];KI(t,i.selectors,!1)&&(r??=[],St(i)?r.unshift(i):r.push(i))}return r}function eM(e,t,n,r,o,i){let s=Ne(e,t);r=Rx(n,s,r,!0),FI(t[V],s,i,e.value,n,r,o)}function tM(e,t,n,r,o,i){let s=i[t];if(s!==null)for(let a=0;a<s.length;a+=2){let l=s[a],u=s[a+1];dr(r,n,l,u)}}function Pf(e,t,n,r,o){let i=J+n,s=t[x],a=o(s,t,e,r,n);t[i]=a,or(e,!0);let l=e.type===2;return l?(Xw(t[V],a,e),(Qv()===0||$r(e))&&Xr(a,t),Xv()):Xr(a,t),va()&&(!l||!cf(e))&&_f(s,t,a,e),e}function Lf(e){let t=e;return Jc()?ry():(t=t.parent,or(t,!1)),t}function nM(e,t){let n=e[Me];if(!n)return;let r;try{r=n.get($e,null)}catch(o){r=null}r?.(t)}function Ff(e,t,n,r,o){let i=e.inputs?.[r],s=e.hostDirectiveInputs?.[r],a=!1;if(s)for(let l=0;l<s.length;l+=2){let u=s[l],c=s[l+1],d=t.data[u];dr(d,n[u],c,o),a=!0}if(i)for(let l of i){let u=n[l],c=t.data[l];dr(c,u,r,o),a=!0}return a}function rM(e,t,n,r,o,i){let s=null,a=null,l=null,u=!1,c=e.directiveToIndex.get(r.type);if(typeof c==`number`?s=c:[s,a,l]=c,a!==null&&l!==null&&e.hostDirectiveInputs&&Object.hasOwn(e.hostDirectiveInputs,o)){let d=e.hostDirectiveInputs[o];for(let f=0;f<d.length;f+=2){let p=d[f];if(p>=a&&p<=l){let g=t.data[p],D=d[f+1];dr(g,n[p],D,i),u=!0}else if(p>l)break}}return s!==null&&Object.hasOwn(r.inputs,o)&&(dr(r,n[s],o,i),u=!0),u}function oM(e,t){let n=ot(t,e),r=n[x];iM(r,n);let o=n[ft];o!==null&&n[Ur]===null&&(n[Ur]=Bw(o,n[Me])),H(L.ComponentStart);try{jf(r,n,n[ne])}finally{H(L.ComponentEnd,n[ne])}}function iM(e,t){for(let n=t.length;n<e.blueprint.length;n++)t.push(e.blueprint[n])}function jf(e,t,n){ga(t);try{let r=e.viewQuery;r!==null&&Td(1,r,n);let o=e.template;o!==null&&_x(e,t,o,1,n),e.firstCreatePass&&(e.firstCreatePass=!1),t[Et]?.finishViewCreation(e),e.staticContentQueries&&Uw(e,t),e.staticViewQueries&&Td(2,e.viewQuery,n);let i=e.components;i!==null&&sM(t,i)}catch(r){throw e.firstCreatePass&&(e.incompleteFirstPass=!0,e.firstCreatePass=!1),r}finally{t[I]&=-5,ma()}}function sM(e,t){for(let n=0;n<t.length;n++)oM(e,t[n])}function ll(e,t,n,r){let o=E(null);try{let i=t.tView,l=Rf(e,i,n,e[I]&4096?4096:16,null,t,null,null,r?.injector??null,r?.embeddedViewInjector??null,r?.dehydratedView??null);l[En]=e[t.index];let c=e[Et];return c!==null&&(l[Et]=c.createEmbeddedView(i)),jf(i,l,n),l}finally{E(o)}}function gi(e,t){return!t||t.firstChild===null||Aw(e)}function mi(e,t,n,r,o=!1){if(e.type===3){let i=e.firstChild,s=i.next,a=Ce(t[i.index]),l=Ce(t[s.index]),u=a;for(;u!==null&&(r.push(u),u!==l);)u=u.nextSibling;return r}for(;n!==null;){if(n.type===128){n=o?n.projectionNext:n.next;continue}let i=t[n.index];if(i!==null)if(Te(i)){let a=i[er];a!==i[ft]&&r.push(Ce(i)),i[I]&4||kx(i,r),r.push(a)}else r.push(Ce(i));let s=n.type;if(s&8)mi(e,t,n.child,r);else if(s&32){let a=Df(n,t),l;for(;l=a();)r.push(l)}else if(s&16){let a=Ix(t,n);if(Array.isArray(a))r.push(...a);else{let l=Wt(t[He]);mi(l[x],l,a,r,!0)}}n=o?n.projectionNext:n.next}return r}function kx(e,t){for(let n=Q;n<e.length;n++){let r=e[n],o=r[x].firstChild;o!==null&&mi(r[x],r,o,t)}}function Ox(e){if(e[Jn]!==null){for(let t of e[Jn])t.impl.addSequence(t);e[Jn].length=0}}var Px=[];function aM(e){return e[We]??lM(e)}function lM(e){let t=Px.pop()??Object.create(cM);return t.lView=e,t}function uM(e){e.lView[We]!==e&&(e.lView=null,Px.push(e))}var cM=O(v({},gn),{consumerIsAlwaysLive:!0,kind:`template`,consumerMarkedDirty:e=>{rr(e.lView)},consumerOnSignalRead(){this.lView[We]=this}});function dM(e){let t=e[We]??Object.create(fM);return t.lView=e,t}var fM=O(v({},gn),{consumerIsAlwaysLive:!0,kind:`template`,consumerMarkedDirty:e=>{let t=Wt(e.lView);for(;t&&!Lx(t[x]);)t=Wt(t);t&&Gc(t)},consumerOnSignalRead(){this.lView[We]=this}});function Lx(e){return e.type!==2}function Fx(e){if(e[Gt]===null)return;let t=!0;for(;t;){let n=!1;for(let r of e[Gt])if(r.dirty&&(n=!0,r.zone===null||Zone.current===r.zone?r.run():r.zone.run(()=>r.run()),e[Gt]===null))return;t=n&&!!(e[I]&8192)}}var pM=100;function jx(e,t=0){let r=e[pt].rendererFactory;r.begin?.();try{hM(e,t)}finally{r.end?.()}}function hM(e,t){let n=td();try{Bo(!0),jd(e,t);let r=0;for(;Xo(e);){if(r===pM)throw new m(103,!1);r++,jd(e,1)}}finally{Bo(n)}}function gM(e,t,n,r){if(nr(t))return;let o=t[I],i=!1;ga(t);let a=!0,l=null,u=null;Lx(e)?(u=aM(t),l=vn(u)):Hs()===null?(a=!1,u=dM(t),l=vn(u)):t[We]&&(Gn(t[We]),t[We]=null);try{qc(t),oy(e.bindingStartIndex),n!==null&&_x(e,t,n,2,r);let c=(o&3)===3;if(c){let p=e.preOrderCheckHooks;p!==null&&Ma(t,p,null)}else{let p=e.preOrderHooks;p!==null&&Ta(t,p,0,null),cd(t,0)}if(mM(t),Fx(t),Ux(t,0),e.contentQueries!==null&&Uw(e,t),true)if(c){let p=e.contentCheckHooks;p!==null&&Ma(t,p)}else{let p=e.contentHooks;p!==null&&Ta(t,p,1),cd(t,1)}yM(e,t);let d=e.components;d!==null&&Vx(t,d,0);let f=e.viewQuery;if(f!==null&&Td(2,f,r),true)if(c){let p=e.viewCheckHooks;p!==null&&Ma(t,p)}else{let p=e.viewHooks;p!==null&&Ta(t,p,2),cd(t,2)}if(e.firstUpdatePass===!0&&(e.firstUpdatePass=!1),t[ia]){for(let p of t[ia])p();t[ia]=null}Ox(t),t[I]&=-73}catch(c){Bx(t,c,i)}finally{u!==null&&(qn(u,l),a&&uM(u)),ma()}}function Bx(e,t,n){let r=!1,o=t,i=e,s=E(null);try{for(;i!==null;){if(Te(i)){i=i[ae];continue}let a=i[Zo];if(a)try{let l=e[He][ne],c={declarationInstance:l,declarationType:l?.constructor,caughtBy:a},d=E(null);try{a(yy(o),c)}finally{E(d)}r=!0;break}catch(l){o=l}i=i[ae]}}finally{E(s)}if(!r)throw n||rr(e),o}function Ux(e,t){for(let n=Rw(e);n!==null;n=kw(n))for(let r=Q;r<n.length;r++){let o=n[r];Hx(o,t)}}function mM(e){for(let t=Rw(e);t!==null;t=kw(t)){if(!(t[I]&2))continue;let n=t[tr];for(let r=0;r<n.length;r++){let o=n[r];Gc(o)}}}function vM(e,t,n){H(L.ComponentStart);let r=ot(t,e);try{Hx(r,n)}finally{H(L.ComponentEnd,r[ne])}}function Hx(e,t){la(e)&&jd(e,t)}function jd(e,t){let r=e[x],o=e[I],i=e[We],s=!!(t===0&&o&16);if(s||=!!(o&64&&t===0),s||=!!(o&1024),s||=!!(i?.dirty&&No(i)),s||=!1,i&&(i.dirty=!1),e[I]&=-9217,s)gM(r,e,r.template,e[ne]);else if(o&8192){let a=E(null);try{try{Fx(e)}catch(u){Bx(e,u,!1)}Ux(e,1);let l=r.components;l!==null&&Vx(e,l,1),Ox(e)}finally{E(a)}}}function Vx(e,t,n){for(let r=0;r<t.length;r++)vM(e,t[r],n)}function yM(e,t){let n=e.hostBindingOpCodes;if(n!==null)try{for(let r=0;r<n.length;r++){let o=n[r];if(o<0)In(~o);else{let i=o,s=n[++r],a=n[++r];sy(s,i);let l=t[i];H(L.HostBindingsUpdateStart,l);try{a(2,l)}finally{H(L.HostBindingsUpdateEnd,l)}}}}finally{In(-1)}}function Bf(e,t){let n=td()?64:1088;for(e[pt].changeDetectionScheduler?.notify(t);e;){e[I]|=n;let r=Wt(e);if(zr(e)&&!r)return e;e=r}return null}function $x(e,t,n,r){return[e,!0,0,t,null,r,null,n,null,null]}function zx(e,t){let n=Q+t;if(n<e.length)return e[n]}function ul(e,t,n,r=!0){let o=t[x];if(wM(o,t,e,n),r){let s=Fd(n,e),a=t[V],l=a.parentNode(e[er]);l!==null&&_b(o,e[Ue],a,t,l,s)}let i=t[Ur];i!==null&&i.firstChild!==null&&(i.firstChild=null)}function qx(e,t){let n=vi(e,t);return n!==void 0&&il(n[x],n),n}function vi(e,t){if(e.length<=Q)return;let n=Q+t,r=e[n];if(r){let o=r[En];o!==null&&o!==e&&Tf(o,r),t>0&&(e[n-1][rt]=r[rt]);let i=qo(e,Q+t);Tb(r[x],r);let s=i[Et];s!==null&&s.detachView(i[x]),r[ae]=null,r[rt]=null,r[I]&=-129}return r}function wM(e,t,n,r){let o=Q+r,i=n.length;r>0&&(n[o-1][rt]=t),r<i-Q?(t[rt]=n[o],Oc(n,Q+r,t)):(n.push(t),t[rt]=null),t[ae]=n;let s=t[En];s!==null&&n!==s&&Gx(s,t);let a=t[Et];a!==null&&a.insertView(e),ua(t),t[I]|=128}function Gx(e,t){let n=e[tr],r=t[ae];if(Yt(r))e[I]|=2;else{let o=r[ae][He];t[He]!==o&&(e[I]|=2)}n===null?e[tr]=[t]:n.push(t)}var bn=class{_lView;_cdRefInjectingView;_appRef=null;_attachedToViewContainer=!1;exhaustive;get rootNodes(){let t=this._lView,n=t[x];return mi(n,t,n.firstChild,[])}constructor(t,n){this._lView=t,this._cdRefInjectingView=n}get context(){return this._lView[ne]}set context(t){this._lView[ne]=t}get destroyed(){return nr(this._lView)}destroy(){if(this._appRef)this._appRef.detachView(this);else if(this._attachedToViewContainer){let t=this._lView[ae];if(Te(t)){let n=t[Yo],r=n?n.indexOf(this):-1;r>-1&&(vi(t,r),qo(n,r))}this._attachedToViewContainer=!1}il(this._lView[x],this._lView)}onDestroy(t){ca(this._lView,t)}markForCheck(){Bf(this._cdRefInjectingView||this._lView,4)}detach(){this._lView[I]&=-129}reattach(){ua(this._lView),this._lView[I]|=128}detectChanges(){this._lView[I]|=1024,jx(this._lView)}checkNoChanges(){}attachToViewContainerRef(){if(this._appRef)throw new m(902,!1);this._attachedToViewContainer=!0}detachFromAppRef(){this._appRef=null;let t=zr(this._lView),n=this._lView[En];n!==null&&!t&&Tf(n,this._lView),Sx(this._lView[x],this._lView)}attachToAppRef(t){if(this._attachedToViewContainer)throw new m(902,!1);this._appRef=t;let n=zr(this._lView),r=this._lView[En];r!==null&&!n&&Gx(r,this._lView),ua(this._lView)}};var eo=(()=>{class e{_declarationLView;_declarationTContainer;elementRef;static __NG_ELEMENT_ID__=xM;constructor(n,r,o){this._declarationLView=n,this._declarationTContainer=r,this.elementRef=o}get ssrId(){return this._declarationTContainer.tView?.ssrId||null}createEmbeddedView(n,r){return this.createEmbeddedViewImpl(n,r)}createEmbeddedViewImpl(n,r,o){return new bn(ll(this._declarationLView,this._declarationTContainer,n,{embeddedViewInjector:r,dehydratedView:o}))}}return e})();function xM(){return cl(re(),C())}function cl(e,t){return e.type&4?new eo(t,e,oo(e,t)):null}function io(e,t,n,r,o){let i=e.data[t];if(i===null)i=DM(e,t,n,r,o),iy()&&(i.flags|=32);else if(i.type&64){i.type=n,i.value=r,i.attrs=o;let s=ny();i.injectorIndex=s===null?-1:s.injectorIndex}return or(i,!0),i}function DM(e,t,n,r,o){let i=Xc(),s=Jc(),a=s?i:i&&i.parent,l=e.data[t]=EM(e,a,n,t,r,o);return CM(e,l,i,s),l}function CM(e,t,n,r){e.firstChild===null&&(e.firstChild=t),n!==null&&(r?n.child==null&&t.parent!==null&&(n.child=t):n.next===null&&(n.next=t,t.prev=n))}function EM(e,t,n,r,o,i){let s=t?t.injectorIndex:-1,a=0;return Jv()&&(a|=128),{type:n,index:r,insertBeforeIndex:null,injectorIndex:s,directiveStart:-1,directiveEnd:-1,directiveStylingLast:-1,componentOffset:-1,controlDirectiveIndex:-1,customControlIndex:-1,propertyBindings:null,flags:a,providerIndexes:0,value:o,namespace:od(),attrs:i,mergedAttrs:null,localNames:null,initialInputs:null,inputs:null,hostDirectiveInputs:null,outputs:null,hostDirectiveOutputs:null,directiveToIndex:null,tView:null,next:null,prev:null,projectionNext:null,child:null,parent:t,projection:null,styles:null,stylesWithoutHost:null,residualStyles:void 0,classes:null,classesWithoutHost:null,residualClasses:void 0,classBindings:0,styleBindings:0}}function SM(e){let t=e[Vc]??[],r=e[ae][V],o=[];for(let i of t)i.data[Lw]!==void 0?o.push(i):IM(i,r);e[Vc]=o}function IM(e,t){let n=0,r=e.firstChild;if(r){let o=e.data[Pw];for(;n<o;){let i=r.nextSibling;Qw(t,r,!1),r=i,n++}}}var bM=()=>null;var MM=()=>null;function Bd(e,t){return bM(e,t)}function Wx(e,t,n){return MM(e,t,n)}var Zx=class{};var fr=class{};var Mn=class{destroyNode=null;static __NG_ELEMENT_ID__=()=>TM()};function TM(){let e=C(),n=ot(re().index,e);return(Yt(n)?n:e)[V]}var Yx=(()=>{class e{static ɵprov=b({token:e,providedIn:`root`,factory:()=>null})}return e})();function Kx(e){return e.debugInfo?.className||e.type.name||null}var Aa={};var Va=class{injector;parentInjector;constructor(t,n){this.injector=t,this.parentInjector=n}get(t,n,r){let o=this.injector.get(t,Aa,r);return o!==Aa||n===Aa?o:this.parentInjector.get(t,n,r)}};function dl(e,t,n){return e[t]=n}function _M(e,t){return e[t]}function Ye(e,t,n){if(n===ge)return!1;let r=e[t];return Object.is(r,n)?!1:(e[t]=n,!0)}function yi(e,t,n,r){let o=Ye(e,t,n);return Ye(e,t+1,r)||o}function Qx(e,t,n,r,o){let i=yi(e,t,n,r);return Ye(e,t+2,o)||i}function AM(e,t,n,r,o,i){let s=yi(e,t,n,r);return yi(e,t+2,o,i)||s}function Kr(e,t,n){return function r(o){let i=r.__ngNativeEl__;i!==void 0&&lI(o,i);Bf(Kt(e)?ot(e.index,t):t,5);let a=t[ne],l=Wy(t,a,n,o),u=r.__ngNextListenerFn__;for(;u;)l=Wy(t,a,u,o)&&l,u=u.__ngNextListenerFn__;return l}}function Wy(e,t,n,r){let o=E(null);try{return H(L.OutputStart,t,n),n(r)!==!1}catch(i){return nM(e,i),!1}finally{H(L.OutputEnd,t,n),E(o)}}function Xx(e,t,n,r,o,i,s,a){let l=$r(e),u=!1,c=null;if(!r&&l&&(c=RM(t,n,i,e.index)),c!==null){let d=c.__ngLastListenerFn__||c;d.__ngNextListenerFn__=s,c.__ngLastListenerFn__=s,u=!0}else{let d=Ne(e,n),f=r?r(d):d;r||(a.__ngNativeEl__=d);let p=o.listen(f,i,a);if(!NM(i))Jx(r?D=>r(Ce(D[e.index])):e.index,t,n,i,a,p,!1)}return u}function NM(e){return e.startsWith(`animation`)||e.startsWith(`transition`)}function RM(e,t,n,r){let o=e.cleanup;if(o!=null)for(let i=0;i<o.length-1;i+=2){let s=o[i];if(s===n&&o[i+1]===r){let a=t[Hr],l=o[i+2];return a&&a.length>l?a[l]:null}typeof s==`string`&&(i+=2)}return null}function Jx(e,t,n,r,o,i,s){let a=t.firstCreatePass?Zc(t):null,l=Wc(n),u=l.length;l.push(o,i),a&&a.push(r,e,u,(u+1)*(s?-1:1))}function Zy(e,t,n,r,o){let i=null,s=null,a=null,l=!1,u=e.directiveToIndex.get(n.type);if(typeof u==`number`?i=u:[i,s,a]=u,s!==null&&a!==null&&e.hostDirectiveOutputs&&Object.hasOwn(e.hostDirectiveOutputs,r)){let c=e.hostDirectiveOutputs[r];for(let d=0;d<c.length;d+=2){let f=c[d];if(f>=s&&f<=a)l=!0,$a(e,t,f,c[d+1],r,o);else if(f>a)break}}return Object.hasOwn(n.outputs,r)&&(l=!0,$a(e,t,i,r,r,o)),l}function $a(e,t,n,r,o,i){let s=t[n],a=t[x],d=s[a.data[n].outputs[r]].subscribe(i);Jx(e.index,a,t,o,i,d,!0)}function kM(){OM()}function OM(){let e=C(),t=$(),n=re();if(t.firstCreatePass&&FM(t,n),n.controlDirectiveIndex===-1)return;ke(`NgSignalForms`);let r=e[n.controlDirectiveIndex];t.data[n.controlDirectiveIndex].controlDef.create(r,new za(e,t,n))}function PM(){LM()}function LM(){let e=C(),t=$(),n=sr();if(n.controlDirectiveIndex===-1)return;let r=t.data[n.controlDirectiveIndex].controlDef,o=e[n.controlDirectiveIndex];r.update(o,new za(e,t,n))}var za=class{lView;tView;tNode;hasPassThrough;constructor(t,n,r){this.lView=t,this.tView=n,this.tNode=r,this.hasPassThrough=!!(r.flags&4096)}get customControl(){return this.tNode.customControlIndex!==-1?this.lView[this.tNode.customControlIndex]:void 0}get nativeElement(){return Ne(this.tNode,this.lView)}get descriptor(){return`<${this.tNode.value}>`}listenToCustomControlOutput(t,n){let r=this.tView.data[this.tNode.customControlIndex];Zy(this.tNode,this.lView,r,t,Kr(this.tNode,this.lView,n))}listenToCustomControlModel(t){let n=this.tNode.flags&1024?`valueChange`:`checkedChange`,r=this.tView.data[this.tNode.customControlIndex];Zy(this.tNode,this.lView,r,n,Kr(this.tNode,this.lView,t))}setInputOnDirectives(t,n,r){let o=this.tNode.inputs?.[t],i=this.tNode.hostDirectiveInputs?.[t];if(!o&&!i)return!1;let s=!1;if(o)for(let a of o){if(a===this.tNode.controlDirectiveIndex)continue;let l=this.lView[a],u=this.tView.data[a];(!r||r(Ky(l,u,t)))&&(dr(u,l,t,n),s=!0)}if(i)for(let a=0;a<i.length;a+=2){let l=i[a];if(l===this.tNode.controlDirectiveIndex)continue;let u=this.lView[l],c=i[a+1],d=this.tView.data[l];(!r||r(Ky(u,d,t)))&&(dr(d,u,c,n),s=!0)}return s}setCustomControlModelInput(t){let n=this.tView.data[this.tNode.customControlIndex],r=this.tNode.flags&1024?`value`:`checked`;rM(this.tNode,this.tView,this.lView,n,r,t)}customControlHasInput(t){if(this.tNode.customControlIndex===-1)return!1;let n=this.tView.data[this.tNode.customControlIndex];return(n.signalFormsInputPresence??=this._buildCustomControlInputCache(n))[t]===!0}_buildCustomControlInputCache(t){let n={};for(let r in t.inputs)n[r]=!0;if(t.hostDirectives!==null){let r=[...t.hostDirectives];for(;r.length>0;){let o=r.shift();if(typeof o!=`function`){for(let s in o.inputs)n[o.inputs[s]]=!0;let i=Yy(o.directive);i!==null&&r.push(...i);continue}for(let i of o()){if(typeof i==`function`)continue;if(i.inputs)for(let a=0;a<i.inputs.length;a+=2){let l=i.inputs[a+1]||i.inputs[a];n[l]=!0}let s=Yy(i.directive);s!==null&&r.push(...s)}}}return n}};function Yy(e){return typeof e==`function`&&`ɵdir`in e?e.ɵdir.hostDirectives??null:null}function Ky(e,t,n){if(!t.inputs||!Object.hasOwn(t.inputs,n))return;let[r,o]=t.inputs[n];if((o&Ti.SignalBased)!==0){let s=e[r][se];return s.value===ro?void 0:s.value}return e[r]}function FM(e,t,n){for(let o=t.directiveStart;o<t.directiveEnd;o++)if(e.data[o].controlDef){t.controlDirectiveIndex=o;break}if(t.controlDirectiveIndex===-1)return;let r=e.data[t.controlDirectiveIndex].controlDef;if(r.passThroughInput&&(t.inputs?.[r.passThroughInput]?.length??0)>1){t.flags|=4096;return}jM(e,t)}function jM(e,t){for(let n=t.directiveStart;n<t.directiveEnd;n++){let r=e.data[n];if(!(t.directiveToIndex&&!t.directiveToIndex.has(r.type))){if(Qy(r,`value`)){t.flags|=1024,t.customControlIndex=n;return}if(Qy(r,`checked`)){t.flags|=2048,t.customControlIndex=n;return}}}if(t.hostDirectiveInputs!==null&&t.hostDirectiveOutputs!==null&&t.directiveToIndex!==null){let n=(r,o)=>{let i=t.hostDirectiveInputs[r],s=t.hostDirectiveOutputs[r+`Change`];if(!i||!s)return!1;for(let a=0;a<i.length;a+=2){let l=i[a];for(let u=0;u<s.length;u+=2)if(l===s[u])for(let d of t.directiveToIndex.values()){if(!Array.isArray(d))continue;let[f,p,g]=d;if(l>=p&&l<=g)return t.flags|=o,t.customControlIndex=f,!0}}return!1};if(n(`value`,1024)||n(`checked`,2048))return}}function Qy(e,t){return BM(e,t)&&UM(e,t+`Change`)}function BM(e,t){return t in e.inputs}function UM(e,t){return t in e.outputs}var Ud=Symbol(`BINDING`);var gr=new y(``);function qa(e,t,n){let r=n?e.styles:null,o=n?e.classes:null,i=0;if(t!==null)for(let s=0;s<t.length;s++){let a=t[s];if(typeof a==`number`)i=a;else if(i==1)o=Ks(o,a);else if(i==2){let l=a,u=t[++s];r=Ks(r,l+`: `+u+`;`)}}n?e.styles=r:e.stylesWithoutHost=r,n?e.classes=o:e.classesWithoutHost=o}function le(e,t=0){let n=C();if(n===null)return S(e,t);return Iw(re(),n,we(e),t)}function Ai(){throw new Error(`invalid`)}function eD(e,t,n,r,o){let i=r===null?null:{"":-1},s=o(e,n);if(s!==null){let a=s,l=null,u=null;for(let c of s)if(c.resolveHostDirectives!==null){[a,l,u]=c.resolveHostDirectives(s);break}$M(e,t,n,a,i,l,u)}i!==null&&r!==null&&HM(n,r,i)}function HM(e,t,n){let r=e.localNames=[];for(let o=0;o<t.length;o+=2){let i=n[t[o+1]];if(i==null)throw new m(-301,!1);r.push(t[o],i)}}function VM(e,t,n){t.componentOffset=n,(e.components??=[]).push(t.index)}function $M(e,t,n,r,o,i,s){let a=r.length,l=null;for(let f=0;f<a;f++){let p=r[f];l===null&&St(p)&&(l=p,VM(e,n,f)),Sd(Fa(n,t),e,p.type)}YM(n,e.data.length,a),l?.viewProvidersResolver&&l.viewProvidersResolver(l);for(let f=0;f<a;f++){let p=r[f];p.providersResolver&&p.providersResolver(p)}let u=!1,c=!1,d=Mx(e,t,a,null);a>0&&(n.directiveToIndex=/* @__PURE__ */ new Map);for(let f=0;f<a;f++){let p=r[f];if(n.mergedAttrs=Qr(n.mergedAttrs,p.hostAttrs),qM(e,n,t,d,p),ZM(d,p,o),s!==null&&s.has(p)){let[D,w]=s.get(p);n.directiveToIndex.set(p.type,[d,D+n.directiveStart,w+n.directiveStart])}else(i===null||!i.has(p))&&n.directiveToIndex.set(p.type,d);p.contentQueries!==null&&(n.flags|=4),(p.hostBindings!==null||p.hostAttrs!==null||p.hostVars!==0)&&(n.flags|=64);let g=p.type.prototype;!u&&(g.ngOnChanges||g.ngOnInit||g.ngDoCheck)&&((e.preOrderHooks??=[]).push(n.index),u=!0),!c&&(g.ngOnChanges||g.ngDoCheck)&&((e.preOrderCheckHooks??=[]).push(n.index),c=!0),d++}zM(e,n,i)}function zM(e,t,n){for(let r=t.directiveStart;r<t.directiveEnd;r++){let o=e.data[r];if(n===null||!n.has(o))Xy(0,t,o,r),Xy(1,t,o,r),ew(t,r,!1);else{let i=n.get(o);Jy(0,t,i,r),Jy(1,t,i,r),ew(t,r,!0)}}}function Xy(e,t,n,r){let o=e===0?n.inputs:n.outputs;for(let i in o)if(Object.hasOwn(o,i)){let s;e===0?s=t.inputs??={}:s=t.outputs??={},s[i]??=[],s[i].push(r),tD(t,i)}}function Jy(e,t,n,r){let o=e===0?n.inputs:n.outputs;for(let i in o)if(Object.hasOwn(o,i)){let s=o[i],a;e===0?a=t.hostDirectiveInputs??={}:a=t.hostDirectiveOutputs??={},a[s]??=[],a[s].push(r,i),tD(t,s)}}function tD(e,t){t===`class`?e.flags|=8:t===`style`&&(e.flags|=16)}function ew(e,t,n){let{attrs:r,inputs:o,hostDirectiveInputs:i}=e;if(r===null||!n&&o===null||n&&i===null||xf(e)){e.initialInputs??=[],e.initialInputs.push(null);return}let s=null,a=0;for(;a<r.length;){let l=r[a];if(l===0){a+=4;continue}else if(l===5){a+=2;continue}else if(typeof l==`number`)break;if(!n&&Object.hasOwn(o,l)){let u=o[l];for(let c of u)if(c===t){s??=[],s.push(l,r[a+1]);break}}else if(n&&Object.hasOwn(i,l)){let u=i[l];for(let c=0;c<u.length;c+=2)if(u[c]===t){s??=[],s.push(u[c+1],r[a+1]);break}}a+=2}e.initialInputs??=[],e.initialInputs.push(s)}function qM(e,t,n,r,o){e.data[r]=o;let s=new cr(o.factory||(o.factory=wn(o.type,!0)),St(o),le,null);e.blueprint[r]=s,n[r]=s,GM(e,t,r,Mx(e,n,o.hostVars,ge),o)}function GM(e,t,n,r,o){let i=o.hostBindings;if(i){let s=e.hostBindingOpCodes;s===null&&(s=e.hostBindingOpCodes=[]);let a=~t.index;WM(s)!=a&&s.push(a),s.push(n,r,i)}}function WM(e){let t=e.length;for(;t>0;){let n=e[--t];if(typeof n==`number`&&n<0)return n}return 0}function ZM(e,t,n){if(n){if(t.exportAs)for(let r=0;r<t.exportAs.length;r++)n[t.exportAs[r]]=e;St(t)&&(n[``]=e)}}function YM(e,t,n){e.flags|=1,e.directiveStart=t,e.directiveEnd=t+n,e.providerIndexes=t}function Uf(e,t,n,r,o,i,s,a){let l=t[x],u=l.consts,d=io(l,e,n,r,it(u,s));return i&&eD(l,t,d,it(u,a),o),d.mergedAttrs=Qr(d.mergedAttrs,d.attrs),d.attrs!==null&&qa(d,d.attrs,!1),d.mergedAttrs!==null&&qa(d,d.mergedAttrs,!0),l.queries!==null&&l.queries.elementStart(l,d),d}function Hf(e,t){mw(e,t),$c(t)&&e.queries.elementEnd(t)}function KM(e,t,n,r,o,i){let s=t.consts,l=io(t,e,n,r,it(s,o));if(l.mergedAttrs=Qr(l.mergedAttrs,l.attrs),i!=null){let u=it(s,i);l.localNames=[];for(let c=0;c<u.length;c+=2)l.localNames.push(u[c],-1)}return l.attrs!==null&&qa(l,l.attrs,!1),l.mergedAttrs!==null&&qa(l,l.mergedAttrs,!0),t.queries!==null&&t.queries.elementStart(t,l),l}var nD=typeof ShadowRoot<`u`;var QM=typeof Document<`u`;function XM(e){return Object.keys(e).map(t=>{let[n,r,o]=e[t],i={propName:n,templateName:t,isSignal:(r&Ti.SignalBased)!==0};return o&&(i.transform=o),i})}function JM(e){return Object.keys(e).map(t=>({propName:e[t],templateName:t}))}function eT(e,t,n){let r=t instanceof te?t:t?.injector;return r&&e.getStandaloneInjector!==null&&(r=e.getStandaloneInjector(r)||r),r?new Va(n,r):n}function tT(e){let t=e.get(fr,null);if(t===null)throw new m(407,!1);return{rendererFactory:t,sanitizer:e.get(Yx,null),changeDetectionScheduler:e.get(Ct,null),ngReflect:!1,tracingService:e.get(At,null,{optional:!0})}}function nT(e,t,n){let r=rD(e);return Yw(t,r,r===`svg`?Fr:r===`math`?sa:n)}function rT(e){if((e&&`localName`in e&&typeof e.localName==`string`?e.localName:e?.tagName)?.toLowerCase()===`script`)throw new m(905,!1)}function rD(e){return(e.selectors[0][0]||`div`).toLowerCase()}var to=class{componentDef;ngModule;selector;componentType;ngContentSelectors;isBoundToModule;cachedInputs=null;cachedOutputs=null;get inputs(){return this.cachedInputs??=XM(this.componentDef.inputs),this.cachedInputs}get outputs(){return this.cachedOutputs??=JM(this.componentDef.outputs),this.cachedOutputs}constructor(t,n){this.componentDef=t,this.ngModule=n,this.componentType=t.type,this.selector=eb(t.selectors),this.ngContentSelectors=t.ngContentSelectors??[],this.isBoundToModule=!!n}create(t,n,r,o,i,s,a,l){H(L.DynamicComponentStart);let u=E(null);try{let c=this.componentDef,d=eT(c,o||this.ngModule,t),f=tT(d),p=f.tracingService;return p&&p.componentCreate?p.componentCreate(Kx(c),()=>this.createComponentRef(f,d,n,r,i,s,a,l)):this.createComponentRef(f,d,n,r,i,s,a,l)}finally{E(u)}}createComponentRef(t,n,r,o,i,s,a,l){let u=this.componentDef,c=oT(o,u,s,i,l),d=t.rendererFactory.createRenderer(null,u),f=o?Gb(d,o,u.encapsulation,n):nT(u,d,a??null);rT(f);let p=n.get(gr,null),g=iT(f,()=>n.get(Z,null)??lf());p&&p.addHost(g);let D=s?.some(tw)||i?.some(R=>typeof R!=`function`&&R.bindings.some(tw)),w=Rf(null,c,null,512|bx(u),null,null,t,d,n,null,Bw(f,n,!0));p&&nD&&g instanceof ShadowRoot&&ca(w,()=>{p.removeHost(g)}),w[J]=f,ga(w);let M=null;try{let R=Uf(J,w,2,`#host`,()=>c.directiveRegistry,!0,0);Xw(d,f,R),Xr(f,w),al(c,w,R),df(c,R,w),Hf(c,R),r!==void 0&&aT(R,this.ngContentSelectors,r),M=ot(R.index,w),w[ne]=M[ne],jf(c,w,null)}catch(R){throw M!==null&&bd(M),bd(w),R}finally{H(L.DynamicComponentEnd),ma()}return new Ga(this.componentType,w,!!D)}};function oT(e,t,n,r,o){let i=e?[`ng-version`,`22.2.6`]:tb(t.selectors[0]),s=null,a=null,l=0;if(n)for(let d of n)l+=d[Ud].requiredVars,d.create&&(d.targetIdx=0,(s??=[]).push(d)),d.update&&(d.targetIdx=0,(a??=[]).push(d));if(r)for(let d=0;d<r.length;d++){let f=r[d];if(typeof f!=`function`)for(let p of f.bindings){l+=p[Ud].requiredVars;let g=d+1;p.create&&(p.targetIdx=g,(s??=[]).push(p)),p.update&&(p.targetIdx=g,(a??=[]).push(p))}}let u=[t];if(r)for(let d of r){let p=Js(typeof d==`function`?d:d.type);u.push(p)}return Nf(0,null,sT(s,a),1,l,u,null,null,null,[i],null)}function iT(e,t){let n=e.getRootNode?.();return QM&&n instanceof Document?n.head:n&&nD&&n instanceof ShadowRoot?n:t().head}function sT(e,t){return!e&&!t?null:n=>{if(n&1&&e)for(let r of e)r.create();if(n&2&&t)for(let r of t)r.update()}}function tw(e){let t=e[Ud].kind;return t===`input`||t===`twoWay`}var Ga=class extends Zx{_rootLView;_hasInputBindings;instance;hostView;changeDetectorRef;componentType;location;previousInputValues=null;_tNode;constructor(t,n,r){super(),this._rootLView=n,this._hasInputBindings=r,this._tNode=aa(n[x],J),this.location=oo(this._tNode,n),this.instance=ot(this._tNode.index,n)[ne],this.hostView=this.changeDetectorRef=new bn(n,void 0),this.componentType=t}setInput(t,n){this._hasInputBindings;let r=this._tNode;if(this.previousInputValues??=/* @__PURE__ */ new Map,this.previousInputValues.has(t)&&Object.is(this.previousInputValues.get(t),n))return;let o=this._rootLView;Ff(r,o[x],o,t,n);this.previousInputValues.set(t,n);Bf(ot(r.index,o),1)}get injector(){return new Qt(this._tNode,this._rootLView)}destroy(){this.hostView.destroy()}onDestroy(t){this.hostView.onDestroy(t)}};function aT(e,t,n){let r=e.projection=[];for(let o=0;o<t.length;o++){let i=n[o];r.push(i!=null&&i.length?Array.from(i):null)}}var _n=(()=>{class e{static __NG_ELEMENT_ID__=lT}return e})();function lT(){return oD(re(),C())}var Hd=class e extends _n{_lContainer;_hostTNode;_hostLView;constructor(t,n,r){super(),this._lContainer=t,this._hostTNode=n,this._hostLView=r}get element(){return oo(this._hostTNode,this._hostLView)}get injector(){return new Qt(this._hostTNode,this._hostLView)}get parentInjector(){let t=of(this._hostTNode,this._hostLView);if(ww(t)){let n=Pa(t,this._hostLView),r=Oa(t),o=n[x].data[r+8];return new Qt(o,n)}else return new Qt(null,this._hostLView)}clear(){for(;this.length>0;)this.remove(this.length-1)}get(t){let n=nw(this._lContainer);return n!==null&&n[t]||null}get length(){return this._lContainer.length-Q}createEmbeddedView(t,n,r){let o,i,s;typeof r==`number`?o=r:r!=null&&(o=r.index,i=r.injector,s=r.onError);let a=Bd(this._lContainer,t.ssrId),l=t.createEmbeddedViewImpl(n||{},i,a);return s&&(l._lView[Zo]=s),this.insertImpl(l,o,gi(this._hostTNode,a)),l}createComponent(t,n,r,o,i,s,a){let l,u,c=n||{};l=c.index,r=c.injector,o=c.projectableNodes,i=c.environmentInjector||c.ngModuleRef,s=c.directives,a=c.bindings,u=c.onError;let d=new to(xn(t)),f=r||this.parentInjector;if(!i&&d.ngModule==null){let R=this.parentInjector.get(te,null);R&&(i=R)}let p=xn(d.componentType??{}),g=Bd(this._lContainer,p?.id??null),D=g?.firstChild??null,w=d.create(f,o,D,i,s,a,this._getHostElementNamespace());return u&&(w.hostView._lView[Zo]=u),this.insertImpl(w.hostView,l,gi(this._hostTNode,g)),w}_getHostElementNamespace(){if(this._hostTNode.type&2){let t=this._hostTNode.parent??this._hostLView[Ue];return t!==null&&t.type&2&&typeof t.value==`string`&&t.value.toLowerCase()===`foreignobject`?null:t?.namespace??null}return this._hostTNode.namespace}insert(t,n){return this.insertImpl(t,n,!0)}insertImpl(t,n,r){let o=t._lView;if(Wv(o)){let a=this.indexOf(t);if(a!==-1)this.detach(a);else{let l=o[ae],u=new e(l,l[Ue],l[ae]);u.detach(u.indexOf(t))}}let i=this._adjustIndex(n),s=this._lContainer;return ul(s,o,i,r),t.attachToViewContainerRef(),Oc(hd(s),i,t),t}move(t,n){return this.insert(t,n)}indexOf(t){let n=nw(this._lContainer);return n!==null?n.indexOf(t):-1}remove(t){let n=this._adjustIndex(t,-1),r=vi(this._lContainer,n);r&&(qo(hd(this._lContainer),n),il(r[x],r))}detach(t){let n=this._adjustIndex(t,-1),r=vi(this._lContainer,n);return r&&qo(hd(this._lContainer),n)!=null?new bn(r):null}_adjustIndex(t,n=0){return t??this.length+n}};function nw(e){return e[Yo]}function hd(e){return e[Yo]||(e[Yo]=[])}function oD(e,t){let n,r=t[e.index];return Te(r)?n=r:(n=$x(r,t,null,e),t[e.index]=n,kf(t,n)),cT(n,t,e,r),new Hd(n,e,t)}function uT(e,t){let n=e[V],r=n.createComment(``),o=Ne(t,e);return lr(n,n.parentNode(o),r,n.nextSibling(o),!1),r}var cT=pT;var dT=()=>!1;function fT(e,t,n){return dT(e,t,n)}function pT(e,t,n,r){if(e[er])return;let o;n.type&8?o=Ce(r):o=uT(t,n),e[er]=o}var Vd=class e{queryList;matches=null;constructor(t){this.queryList=t}clone(){return new e(this.queryList)}setDirty(){this.queryList.setDirty()}};var $d=class e{queries;constructor(t=[]){this.queries=t}createEmbeddedView(t){let n=t.queries;if(n!==null){let r=t.contentQueries!==null?t.contentQueries[0]:n.length,o=[];for(let i=0;i<r;i++){let s=n.getByIndex(i),a=this.queries[s.indexInDeclarationView];o.push(a.clone())}return new e(o)}return null}insertView(t){this.dirtyQueriesWithMatches(t)}detachView(t){this.dirtyQueriesWithMatches(t)}finishViewCreation(t){this.dirtyQueriesWithMatches(t)}dirtyQueriesWithMatches(t){for(let n=0;n<this.queries.length;n++)$f(t,n).matches!==null&&this.queries[n].setDirty()}};var Wa=class{flags;read;predicate;constructor(t,n,r=null){this.flags=n,this.read=r,typeof t==`string`?this.predicate=wT(t):this.predicate=t}};var zd=class e{queries;constructor(t=[]){this.queries=t}elementStart(t,n){for(let r=0;r<this.queries.length;r++)this.queries[r].elementStart(t,n)}elementEnd(t){for(let n=0;n<this.queries.length;n++)this.queries[n].elementEnd(t)}embeddedTView(t){let n=null;for(let r=0;r<this.length;r++){let o=n!==null?n.length:0,i=this.getByIndex(r).embeddedTView(t,o);i&&(i.indexInDeclarationView=r,n!==null?n.push(i):n=[i])}return n!==null?new e(n):null}template(t,n){for(let r=0;r<this.queries.length;r++)this.queries[r].template(t,n)}getByIndex(t){return this.queries[t]}get length(){return this.queries.length}track(t){this.queries.push(t)}};var qd=class e{metadata;matches=null;indexInDeclarationView=-1;crossesNgTemplate=!1;_declarationNodeIndex;_appliesToNextNode=!0;constructor(t,n=-1){this.metadata=t,this._declarationNodeIndex=n}elementStart(t,n){this.isApplyingToNode(n)&&this.matchTNode(t,n)}elementEnd(t){this._declarationNodeIndex===t.index&&(this._appliesToNextNode=!1)}template(t,n){this.elementStart(t,n)}embeddedTView(t,n){return this.isApplyingToNode(t)?(this.crossesNgTemplate=!0,this.addMatch(-t.index,n),new e(this.metadata)):null}isApplyingToNode(t){if(this._appliesToNextNode&&(this.metadata.flags&1)!==1){let n=this._declarationNodeIndex,r=t.parent;for(;r!==null&&r.type&8&&r.index!==n;)r=r.parent;return n===(r!==null?r.index:-1)}return this._appliesToNextNode}matchTNode(t,n){let r=this.metadata.predicate;if(Array.isArray(r))for(let o=0;o<r.length;o++){let i=r[o];this.matchTNodeWithReadOption(t,n,hT(n,i)),this.matchTNodeWithReadOption(t,n,_a(n,t,i,!1,!1))}else r===eo?n.type&4&&this.matchTNodeWithReadOption(t,n,-1):this.matchTNodeWithReadOption(t,n,_a(n,t,r,!1,!1))}matchTNodeWithReadOption(t,n,r){if(r!==null){let o=this.metadata.read;if(o!==null)if(o===Tt||o===_n||o===xe||o===eo&&n.type&4)this.addMatch(n.index,-2);else{let i=_a(n,t,o,!1,!1);i!==null&&this.addMatch(n.index,i)}else this.addMatch(n.index,r)}}addMatch(t,n){this.matches===null?this.matches=[t,n]:this.matches.push(t,n)}};function hT(e,t){let n=e.localNames;if(n!==null){for(let r=0;r<n.length;r+=2)if(n[r]===t)return n[r+1]}return null}function gT(e,t){return e.type&11?oo(e,t):e.type&4?cl(e,t):null}function mT(e,t,n,r){return n===-1?gT(t,e):n===-2?vT(e,t,r):di(e,e[x],n,t)}function vT(e,t,n){if(n===Tt)return oo(t,e);if(n===eo)return cl(t,e);if(n===_n)return oD(t,e);if(n===xe)return new Qt(t,e)}function iD(e,t,n,r){let o=t[Et].queries[r];if(o.matches===null){let i=e.data,s=n.matches,a=[];for(let l=0;s!==null&&l<s.length;l+=2){let u=s[l];if(u<0)a.push(null);else{let c=i[u];a.push(mT(t,c,s[l+1],n.metadata.read))}}o.matches=a}return o.matches}function Gd(e,t,n,r){let o=e.queries.getByIndex(n),i=o.matches;if(i!==null){let s=iD(e,t,o,n);for(let a=0;a<i.length;a+=2){let l=i[a];if(l>0)r.push(s[a/2]);else{let u=i[a+1],c=t[-l];for(let d=Q;d<c.length;d++){let f=c[d];f[En]===f[ae]&&Gd(f[x],f,u,r)}if(c[tr]!==null){let d=c[tr];for(let f=0;f<d.length;f++){let p=d[f];Gd(p[x],p,u,r)}}}}}return r}function Vf(e,t){return e[Et].queries[t].queryList}function sD(e,t,n){let r=new ja((n&4)===4);return Kv(e,t,r,r.destroy),(t[Et]??=new $d).queries.push(new Vd(r))-1}function aD(e,t,n){let r=$();return r.firstCreatePass&&(lD(r,new Wa(e,t,n),-1),(t&2)===2&&(r.staticViewQueries=!0)),sD(r,C(),t)}function yT(e,t,n,r){let o=$();if(o.firstCreatePass){let i=re();lD(o,new Wa(t,n,r),i.index),xT(o,e),(n&2)===2&&(o.staticContentQueries=!0)}return sD(o,C(),n)}function wT(e){return e.split(`,`).map(t=>t.trim())}function lD(e,t,n){e.queries===null&&(e.queries=new zd),e.queries.track(new qd(t,n))}function xT(e,t){let n=e.contentQueries||(e.contentQueries=[]);t!==(n.length?n[n.length-1]:-1)&&n.push(e.queries.length-1,t)}function $f(e,t){return e.queries.getByIndex(t)}function uD(e,t){let n=e[x],r=$f(n,t);return r.crossesNgTemplate?Gd(n,e,t,[]):iD(n,e,r,t)}function cD(e,t,n){let r,o=Oo(()=>{r._dirtyCounter();let i=CT(r,e);if(t&&i===void 0)throw new m(-951,!1);return i});return r=o[se],r._dirtyCounter=ee(0),r._flatValue=void 0,o}function dD(e){return cD(!0,!1,e)}function fD(e){return cD(!0,!0,e)}function DT(e,t){let n=e[se];n._lView=C(),n._queryIndex=t,n._queryList=Vf(n._lView,t),n._queryList.onDirty(()=>n._dirtyCounter.update(r=>r+1))}function CT(e,t){let n=e._lView,r=e._queryIndex;if(n===void 0||r===void 0||n[I]&4)return t?void 0:be;let o=Vf(n,r),i=uD(n,r);return o.reset(i,_w),t?o.first:o._changesDetected||e._flatValue===void 0?e._flatValue=o.toArray():e._flatValue}function so(e){return!!e&&typeof e.then==`function`}function zf(e){return!!e&&typeof e.subscribe==`function`}var pr=class{};var fl=class{};var Za=class extends pr{ngModuleType;_parent;_bootstrapComponents=[];_r3Injector;instance;destroyCbs=[];constructor(t,n,r,o=!0){super(),this.ngModuleType=t,this._parent=n;let i=Av(t);this._bootstrapComponents=zI(i.bootstrap),this._r3Injector=id(t,n,[{provide:pr,useValue:this},...r],Ho(t),/* @__PURE__ */ new Set([`environment`])),o&&this.resolveInjectorInitializers()}resolveInjectorInitializers(){this._r3Injector.resolveInjectorInitializers(),this.instance=this._r3Injector.get(this.ngModuleType)}get injector(){return this._r3Injector}destroy(){let t=this._r3Injector;!t.destroyed&&t.destroy(),this.destroyCbs.forEach(n=>n()),this.destroyCbs=null}onDestroy(t){this.destroyCbs.push(t)}};var Ya=class extends fl{moduleType;constructor(t){super(),this.moduleType=t}create(t){return new Za(this.moduleType,t,[])}};var wi=class extends pr{injector;instance=null;constructor(t){super();let n=new Kn([...t.providers,{provide:pr,useValue:this}],t.parent||Wo(),t.debugName,/* @__PURE__ */ new Set([`environment`]));this.injector=n,t.runEnvironmentInitializers&&n.resolveInjectorInitializers()}destroy(){this.injector.destroy()}onDestroy(t){this.injector.onDestroy(t)}};function Ni(e,t,n=null){return new wi({providers:e,parent:t,debugName:n,runEnvironmentInitializers:!0}).injector}var ET=(()=>{class e{_injector;cachedInjectors=/* @__PURE__ */ new Map;constructor(n){this._injector=n}getOrCreateStandaloneInjector(n){if(!n.standalone)return null;if(!this.cachedInjectors.has(n)){let r=Fc(!1,n.type),o=r.length>0?Ni([r],this._injector,``):null;this.cachedInjectors.set(n,o)}return this.cachedInjectors.get(n)}ngOnDestroy(){try{for(let n of this.cachedInjectors.values())n!==null&&n.destroy()}finally{this.cachedInjectors.clear()}}static ɵprov=b({token:e,providedIn:`environment`,factory:()=>new e(S(te))})}return e})();function Ri(e){return Di(()=>{let t=pD(e),n=O(v({},t),{decls:e.decls,vars:e.vars,template:e.template,consts:e.consts||null,ngContentSelectors:e.ngContentSelectors,onPush:e.changeDetection!==sf.Eager,directiveDefs:null,pipeDefs:null,dependencies:t.standalone&&e.dependencies||null,getStandaloneInjector:t.standalone?o=>o.get(ET).getOrCreateStandaloneInjector(n):null,getExternalStyles:null,signals:e.signals??!1,data:e.data||{},encapsulation:e.encapsulation||vt.Emulated,styles:e.styles||be,_:null,schemas:e.schemas||null,tView:null,id:``});t.standalone&&ke(`NgStandalone`),hD(n);let r=e.dependencies;return n.directiveDefs=rw(r,ST),n.pipeDefs=rw(r,Nv),n.id=MT(n),n})}function ST(e){return xn(e)||Js(e)}function ki(e){return Di(()=>({type:e.type,bootstrap:e.bootstrap||be,declarations:e.declarations||be,imports:e.imports||be,exports:e.exports||be,transitiveCompileScopes:null,schemas:e.schemas||null,id:e.id||null}))}function IT(e,t){if(e==null)return Dn;let n={};for(let r in e)if(Object.hasOwn(e,r)){let o=e[r],i,s,a,l;Array.isArray(o)?(a=o[0],i=o[1],s=o[2]??i,l=o[3]||null):(i=o,s=o,a=Ti.None,l=null),n[i]=[r,a,l],t[i]=s}return n}function bT(e){if(e==null)return Dn;let t={};for(let n in e)Object.hasOwn(e,n)&&(t[e[n]]=n);return t}function An(e){return Di(()=>{let t=pD(e);return hD(t),t})}function pl(e){return{type:e.type,name:e.name,factory:null,pure:e.pure!==!1,standalone:e.standalone??!0,onDestroy:e.type.prototype.ngOnDestroy||null}}function pD(e){let t={};return{type:e.type,providersResolver:null,viewProvidersResolver:null,factory:null,hostBindings:e.hostBindings||null,hostVars:e.hostVars||0,hostAttrs:e.hostAttrs||null,contentQueries:e.contentQueries||null,declaredInputs:t,inputConfig:e.inputs||Dn,exportAs:e.exportAs||null,standalone:e.standalone??!0,signals:e.signals===!0,selectors:e.selectors||be,viewQuery:e.viewQuery||null,features:e.features||null,setInput:null,resolveHostDirectives:null,hostDirectives:null,controlDef:null,signalFormsInputPresence:null,inputs:IT(e.inputs,t),outputs:bT(e.outputs),debugInfo:null}}function hD(e){e.features?.forEach(t=>t(e))}function rw(e,t){return e?()=>{let n=typeof e==`function`?e():e,r=[];for(let o of n){let i=t(o);i!==null&&r.push(i)}return r}:null}function MT(e){let t=0,n=typeof e.consts==`function`?``:e.consts,r=[e.selectors,e.ngContentSelectors,e.hostVars,e.hostAttrs,n,e.vars,e.decls,e.encapsulation,e.standalone,e.signals,e.exportAs,JSON.stringify(e.inputs),JSON.stringify(e.outputs),Object.getOwnPropertyNames(e.type.prototype),!!e.contentQueries,!!e.viewQuery];for(let i of r.join(`|`))t=Math.imul(31,t)+i.charCodeAt(0)<<0;return t+=2147483648,`c`+t}var qf=new y(``);function gD(e){return nt([{provide:qf,multi:!0,useValue:e}])}var Gf=(()=>{class e{resolve;reject;initialized=!1;done=!1;donePromise=new Promise((n,r)=>{this.resolve=n,this.reject=r});appInits=h(qf,{optional:!0})??[];injector=h(xe);constructor(){}runInitializers(){if(this.initialized)return;let n=[];for(let o of this.appInits){let i=de(this.injector,o);if(so(i))n.push(i);else if(zf(i)){let s=new Promise((a,l)=>{i.subscribe({complete:a,error:l})});n.push(s)}}let r=()=>{this.done=!0,this.resolve()};Promise.all(n).then(()=>{r()}).catch(o=>{this.reject(o)}),n.length===0&&r(),this.initialized=!0}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();function TT(e){return t=>{t.controlDef={create:(n,r)=>{n?.ɵngControlCreate(r)},update:(n,r)=>{n?.ɵngControlUpdate?.(r)},passThroughInput:e}}}function _T(e){return Object.getPrototypeOf(e.prototype).constructor}function mD(e){let t=_T(e.type),n=!0,r=[e];for(;t&&t!==Function.prototype&&t!==Object.prototype;){let o,i=Object.hasOwn(t,$o)?t[$o]:void 0,s=Object.hasOwn(t,zo)?t[zo]:void 0;if(St(e))o=i??s;else{if(i)throw new m(903,!1);o=s}if(o){if(n){r.push(o);let l=e;l.inputs=gd(e.inputs),l.declaredInputs=gd(e.declaredInputs),l.outputs=gd(e.outputs);let u=o.hostBindings;u&&OT(e,u);let c=o.viewQuery,d=o.contentQueries;if(c&&RT(e,c),d&&kT(e,d),AT(e,o),_v(e.outputs,o.outputs),St(o)&&o.data.animation){let f=e.data;f.animation=(f.animation||[]).concat(o.data.animation)}}let a=o.features;if(a)for(let l=0;l<a.length;l++){let u=a[l];u&&u.ngInherit&&u(e),u===mD&&(n=!1)}}t=Object.getPrototypeOf(t)}NT(r)}function AT(e,t){for(let n in t.inputs){if(!Object.hasOwn(t.inputs,n)||Object.hasOwn(e.inputs,n))continue;let r=t.inputs[n];r!==void 0&&(e.inputs[n]=r,e.declaredInputs[n]=t.declaredInputs[n])}}function NT(e){let t=0,n=null;for(let r=e.length-1;r>=0;r--){let o=e[r];o.hostVars=t+=o.hostVars,o.hostAttrs=Qr(o.hostAttrs,n=Qr(n,o.hostAttrs))}}function gd(e){return e===Dn?{}:e===be?[]:e}function RT(e,t){let n=e.viewQuery;n?e.viewQuery=(r,o)=>{t(r,o),n(r,o)}:e.viewQuery=t}function kT(e,t){let n=e.contentQueries;n?e.contentQueries=(r,o,i)=>{t(r,o,i),n(r,o,i)}:e.contentQueries=t}function OT(e,t){let n=e.hostBindings;n?e.hostBindings=(r,o)=>{t(r,o),n(r,o)}:e.hostBindings=t}function vD(e,t,n,r,o,i,s,a){if(n.firstCreatePass){e.mergedAttrs=Qr(e.mergedAttrs,e.attrs);let c=e.tView=Nf(2,e,o,i,s,n.directiveRegistry,n.pipeRegistry,null,n.schemas,n.consts,null);n.queries!==null&&(n.queries.template(n,e),c.queries=n.queries.embeddedTView(e))}a&&(e.flags|=a),or(e,!1);let l=LT(n,t,e,r);va()&&_f(n,t,l,e),Xr(l,t);let u=$x(l,t,l,e);t[r+J]=u,kf(t,u),fT(u,e,t)}function PT(e,t,n,r,o,i,s,a,l,u,c){let d=n+J,f;return t.firstCreatePass?(f=io(t,d,4,s||null,a||null),da()&&eD(t,e,f,it(t.consts,u),Of),mw(t,f)):f=t.data[d],vD(f,e,t,n,r,o,i,l),$r(f)&&al(t,e,f),u!=null&&_i(e,f,c),f}function Ka(e,t,n,r,o,i,s,a,l,u,c){let d=n+J,f;if(t.firstCreatePass){if(f=io(t,d,4,s||null,a||null),u!=null){let p=it(t.consts,u);f.localNames=[];for(let g=0;g<p.length;g+=2)f.localNames.push(p[g],-1)}}else f=t.data[d];return vD(f,e,t,n,r,o,i,l),u!=null&&_i(e,f,c),f}function yD(e,t,n,r,o,i,s,a){let l=C(),u=$();return PT(l,u,e,t,n,r,o,it(u.consts,i),void 0,s,a),yD}var LT=FT;function FT(e,t,n,r){return ei(!0),t[V].createComment(``)}var hl=(()=>{class e{log(n){console.log(n)}warn(n){console.warn(n)}static ɵfac=function(r){return new(r||e)};static ɵprov=b({token:e,factory:e.ɵfac,providedIn:`platform`})}return e})();var Wf=new y(``);var Oi=new y(``);function wD(){oc(e=>{throw new m(-600,``)})}var jT=10;var tn=(()=>{class e{_runningTick=!1;_destroyed=!1;_destroyListeners=[];_views=[];internalErrorHandler=h($e);afterRenderManager=h(Sf);zonelessEnabled=h(Gr);rootEffectScheduler=h(Da);dirtyFlags=0;tracingSnapshot=null;allTestViews=/* @__PURE__ */ new Set;autoDetectTestViews=/* @__PURE__ */ new Set;includeAllTestViews=!1;afterTick=new oe;get allViews(){return[...(this.includeAllTestViews?this.allTestViews:this.autoDetectTestViews).keys(),...this._views]}get destroyed(){return this._destroyed}componentTypes=[];components=[];internalPendingTask=h(It);get isStable(){return this.internalPendingTask.hasPendingTasksObservable.pipe(G(n=>!n))}constructor(){h(At,{optional:!0})}whenStable(){let n;return new Promise(r=>{n=this.isStable.subscribe({next:o=>{o&&r()}})}).finally(()=>{n.unsubscribe()})}_injector=h(te);_rendererFactory=null;get injector(){return this._injector}bootstrap(n,r){return this.bootstrapImpl(n,r)}bootstrapImpl(n,r,o=xe.NULL){return this._injector.get(W).run(()=>{if(H(L.BootstrapComponentStart),!this._injector.get(Gf).done)throw new m(405,``);let a=xn(n),l=this._injector.get(pr),u=new to(a,l);this.componentTypes.push(n);let{hostElement:c,directives:d,bindings:f}=BT(r),p=c||u.selector,g=u.create(o,[],p,l.injector,d,f),D=g.location.nativeElement,w=g.injector.get(Wf,null);return w?.registerApplication(D),g.onDestroy(()=>{this.detachView(g.hostView),ci(this.components,g),w?.unregisterApplication(D)}),this._loadComponent(g),H(L.BootstrapComponentEnd,g),g})}tick(){this.zonelessEnabled||(this.dirtyFlags|=1),this._tick()}_tick(){H(L.ChangeDetectionStart),this.tracingSnapshot!==null?this.tracingSnapshot.run(ol.CHANGE_DETECTION,this.tickImpl):this.tickImpl()}tickImpl=()=>{if(this._runningTick)throw H(L.ChangeDetectionEnd),new m(101,!1);let n=E(null);try{this._runningTick=!0,this.synchronize()}finally{this._runningTick=!1,this.tracingSnapshot?.dispose(),this.tracingSnapshot=null,E(n),this.afterTick.next(),H(L.ChangeDetectionEnd)}};synchronize(){this._rendererFactory===null&&!this._injector.destroyed&&(this._rendererFactory=this._injector.get(fr,null,{optional:!0}));let n=0;for(;this.dirtyFlags!==0&&n++<jT;){H(L.ChangeDetectionSyncStart);try{this.synchronizeOnce()}finally{H(L.ChangeDetectionSyncEnd)}}}synchronizeOnce(){this.dirtyFlags&16&&(this.dirtyFlags&=-17,this.rootEffectScheduler.flush());let n=!1;if(this.dirtyFlags&7){let r=!!(this.dirtyFlags&1);this.dirtyFlags&=-8,this.dirtyFlags|=8;for(let{_lView:o}of this.allViews){if(!r&&!Xo(o))continue;jx(o,r&&!this.zonelessEnabled?0:1),n=!0}if(this.dirtyFlags&=-5,this.syncDirtyFlagsWithViews(),this.dirtyFlags&23)return}n||(this._rendererFactory?.begin?.(),this._rendererFactory?.end?.()),this.dirtyFlags&8&&(this.dirtyFlags&=-9,this.afterRenderManager.execute()),this.syncDirtyFlagsWithViews()}syncDirtyFlagsWithViews(){if(this.allViews.some(({_lView:n})=>Xo(n))){this.dirtyFlags|=2;return}else this.dirtyFlags&=-8}attachView(n){let r=n;this._views.push(r),r.attachToAppRef(this)}detachView(n){let r=n;ci(this._views,r),r.detachFromAppRef()}_loadComponent(n){this.attachView(n.hostView);try{this.tick()}catch(o){this.internalErrorHandler(o)}this.components.push(n),this._injector.get(Oi,[]).forEach(o=>o(n))}ngOnDestroy(){if(!this._destroyed)try{this._destroyListeners.forEach(n=>n()),this._views.slice().forEach(n=>n.destroy())}finally{this._destroyed=!0,this._views=[],this._destroyListeners=[]}}onDestroy(n){return this._destroyListeners.push(n),()=>ci(this._destroyListeners,n)}destroy(){if(this._destroyed)throw new m(406,!1);let n=this._injector;n.destroy&&!n.destroyed&&n.destroy()}get viewCount(){return this._views.length}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();function BT(e){return e===void 0||typeof e==`string`||e instanceof Element?{hostElement:e}:e}function ci(e,t){let n=e.indexOf(t);n>-1&&e.splice(n,1)}function gl(e,t,n,r){let o=C();if(Ye(o,Sn(),t)){$();eM(sr(),o,e,t,n,r)}return gl}function Na(e){if(ke(`NgAnimateEnter`),!Ii)return Na;let t=C();if(lx(t))return Na;let n=re(),r=t[Me].get(W);return wx(),px(Uy(t),n,()=>UT(t,n,e,r)),vx(t[Me]),yx(t[Me],Uy(t)),Na}function UT(e,t,n,r){let o=Ne(t,e),i=e[V],s=dx(n),a=[],l=!1,u=d=>{if(hi(d)!==o)return;let f=d instanceof AnimationEvent?`animationend`:`transitionend`;r.runOutsideAngular(()=>{i.listen(o,f,c)})},c=d=>{hi(d)===o&&(Ef(d,o)&&(l=!0),HT(d,o,i))};s&&s.length>0&&(r.runOutsideAngular(()=>{a.push(i.listen(o,`animationstart`,u)),a.push(i.listen(o,`transitionstart`,u))}),ub(o,s,a),fx(i,o,s),r.runOutsideAngular(()=>{requestAnimationFrame(()=>{l||(ax(o,ur,Ii),ur.has(o)||(pi(i,o,s),Cf(o)))})}))}function HT(e,t,n){let r=Jr.get(t);hi(e)!==t||!r||Ef(e,t)&&(e.stopPropagation(),pi(n,t,r.classList),Cf(t))}function Ra(e){if(ke(`NgAnimateLeave`),!Ii)return Ra;let t=C();if(lx(t))return Ra;let r=re(),o=t[Me].get(W);return wx(),xb(),px(rl(t),r,()=>VT(t,r,e,o)),vx(t[Me]),Ra}function VT(e,t,n,r){let{promise:o,resolve:i}=ya(),s=Ne(t,e),a=e[V];Jt.add(e[ht]),(rl(e).get(t.index).resolvers??=[]).push(i);let l=dx(n);return l&&l.length>0?$T(s,t,e,l,a,r):i(),{promise:o,resolve:i}}function $T(e,t,n,r,o,i){db(e,o);let s=[],a=rl(n).get(t.index)?.resolvers,l,u=!1,c=d=>{hi(d)!==e&&d.type!==`animation-fallback`||(d.type===`animation-fallback`||d.detail?.cancel||Ef(d,e))&&(u=!0,l&&clearTimeout(l),d.type!==`animation-fallback`&&d.stopPropagation(),ur.delete(e),By(t,e),pi(o,e,r),Hy(a,s),Vy(n,t))};i.runOutsideAngular(()=>{s.push(o.listen(e,`animationend`,c)),s.push(o.listen(e,`transitionend`,c))}),cx(t,e),fx(o,e,r),i.runOutsideAngular(()=>{requestAnimationFrame(()=>{if(u)return;ax(e,ur,Ii);let d=ur.get(e);d?(l=setTimeout(()=>{c(new CustomEvent(`animation-fallback`))},d.duration+50),s.push(()=>clearTimeout(l))):(By(t,e),pi(o,e,r),Hy(a,s),Vy(n,t))})})}var Wd=class{destroy(t){}updateValue(t,n){}swap(t,n){let r=Math.min(t,n),o=Math.max(t,n),i=this.detach(o);if(o-r>1){let s=this.detach(r);this.attach(r,i),this.attach(o,s)}else this.attach(r,i)}move(t,n){this.attach(n,this.detach(t))}};function md(e,t,n,r,o){return e===n&&Object.is(t,r)?1:Object.is(o(e,t),o(n,r))?-1:0}function zT(e,t,n,r){let o,i,s=0,a=e.length-1;if(Array.isArray(t)){E(r);let u=t.length-1;for(E(null);s<=a&&s<=u;){let c=e.at(s),d=t[s],f=md(s,c,s,d,n);if(f!==0){f<0&&e.updateValue(s,d),s++;continue}let p=e.at(a),g=t[u],D=md(a,p,u,g,n);if(D!==0){D<0&&e.updateValue(a,g),a--,u--;continue}let w=n(s,c),M=n(a,p),R=n(s,d);if(Object.is(R,M)){let pe=n(u,g);Object.is(pe,w)?(e.swap(s,a),e.updateValue(a,g),u--,a--):e.move(a,s),e.updateValue(s,d),s++;continue}if(o??=new Qa,i??=iw(e,s,a,n),Zd(e,o,s,R))e.updateValue(s,d),s++,a++;else if(i.has(R))o.set(w,e.detach(s)),a--;else{let pe=e.create(s,t[s]);e.attach(s,pe),s++,a++}}for(;s<=u;)ow(e,o,n,s,t[s]),s++}else if(t!=null){E(r);let u=t[Symbol.iterator]();E(null);let c=u.next();for(;!c.done&&s<=a;){let d=e.at(s),f=c.value,p=md(s,d,s,f,n);if(p!==0)p<0&&e.updateValue(s,f),s++,c=u.next();else{o??=new Qa,i??=iw(e,s,a,n);let g=n(s,f);if(Zd(e,o,s,g))e.updateValue(s,f),s++,a++,c=u.next();else if(!i.has(g))e.attach(s,e.create(s,f)),s++,a++,c=u.next();else{let D=n(s,d);o.set(D,e.detach(s)),a--}}}for(;!c.done;)ow(e,o,n,e.length,c.value),c=u.next()}for(;s<=a;)e.destroy(e.detach(a--));o?.forEach(u=>{e.destroy(u)})}function Zd(e,t,n,r){return t!==void 0&&t.has(r)?(e.attach(n,t.get(r)),t.delete(r),!0):!1}function ow(e,t,n,r,o){if(Zd(e,t,r,n(r,o)))e.updateValue(r,o);else{let i=e.create(r,o);e.attach(r,i)}}function iw(e,t,n,r){let o=/* @__PURE__ */ new Set;for(let i=t;i<=n;i++)o.add(r(i,e.at(i)));return o}var Qa=class{kvMap=/* @__PURE__ */ new Map;_vMap=void 0;has(t){return this.kvMap.has(t)}delete(t){if(!this.has(t))return!1;let n=this.kvMap.get(t);return this._vMap!==void 0&&this._vMap.has(n)?(this.kvMap.set(t,this._vMap.get(n)),this._vMap.delete(n)):this.kvMap.delete(t),!0}get(t){return this.kvMap.get(t)}set(t,n){if(this.kvMap.has(t)){let r=this.kvMap.get(t);this._vMap===void 0&&(this._vMap=/* @__PURE__ */ new Map);let o=this._vMap;for(;o.has(r);)r=o.get(r);o.set(r,n)}else this.kvMap.set(t,n)}forEach(t){for(let[n,r]of this.kvMap)if(t(r,n),this._vMap!==void 0){let o=this._vMap;for(;o.has(r);)r=o.get(r),t(r,n)}}};function qT(e,t,n,r,o,i,s,a){ke(`NgControlFlow`);let l=C(),u=$();return Ka(l,u,e,t,n,r,o,it(u.consts,i),256,s,a),Zf}function Zf(e,t,n,r,o,i,s,a){return ke(`NgControlFlow`),GT(e,t,n,r,o,i,s,a),Zf}function GT(e,t,n,r,o,i,s,a){let l=C(),u=$();Ka(l,u,e,t,n,r,o,it(u.consts,i),512,s,a)}function WT(e,t){ke(`NgControlFlow`);let n=C(),r=Sn(),o=n[r]!==ge?n[r]:-1,i=o!==-1?Xa(n,J+o):void 0,s=0;if(Ye(n,r,e)){let a=E(null);try{if(i!==void 0&&qx(i,s),e!==-1){let l=J+e,u=Xa(n,l),c=Xd(n[x],l),d=Wx(u,c,n);ul(u,ll(n,c,t,{dehydratedView:d}),s,gi(c,d))}}finally{E(a)}}else if(i!==void 0){let a=zx(i,s);a!==void 0&&(a[ne]=t)}}var Yd=class{lContainer;$implicit;$index;constructor(t,n,r){this.lContainer=t,this.$implicit=n,this.$index=r}get $count(){return this.lContainer.length-Q}};function ZT(e){return e}function YT(e,t){return t}var Kd=class{hasEmptyBlock;trackByFn;liveCollection;constructor(t,n,r){this.hasEmptyBlock=t,this.trackByFn=n,this.liveCollection=r}};function KT(e,t,n,r,o,i,s,a,l,u,c,d,f){ke(`NgControlFlow`);let p=C(),g=$(),D=l!==void 0,w=C(),R=new Kd(D,a?s.bind(w[He][ne]):s);w[J+e]=R,Ka(p,g,e+1,t,n,r,o,it(g.consts,i),256),D&&Ka(p,g,e+2,l,u,c,d,it(g.consts,f),512)}var Qd=class extends Wd{lContainer;hostLView;templateTNode;operationsCounter=void 0;needsIndexUpdate=!1;constructor(t,n,r){super(),this.lContainer=t,this.hostLView=n,this.templateTNode=r}get length(){return this.lContainer.length-Q}at(t){return this.getLView(t)[ne].$implicit}attach(t,n){let r=n[Ur];this.needsIndexUpdate||=t!==this.length,ul(this.lContainer,n,t,gi(this.templateTNode,r)),XT(this.lContainer,t)}detach(t){return this.needsIndexUpdate||=t!==this.length-1,JT(this.lContainer,t),e1(this.lContainer,t)}create(t,n){let r=Bd(this.lContainer,this.templateTNode.tView.ssrId);return ll(this.hostLView,this.templateTNode,new Yd(this.lContainer,n,t),{dehydratedView:r})}destroy(t){il(t[x],t)}updateValue(t,n){this.getLView(t)[ne].$implicit=n}reset(){this.needsIndexUpdate=!1}updateIndexes(){if(this.needsIndexUpdate)for(let t=0;t<this.length;t++)this.getLView(t)[ne].$index=t}getLView(t){return t1(this.lContainer,t)}};function QT(e){let t=E(null),n=Ve();try{let r=C(),o=r[x],i=r[n],s=n+1,a=Xa(r,s);if(i.liveCollection===void 0)i.liveCollection=new Qd(a,r,Xd(o,s));else i.liveCollection.reset();let l=i.liveCollection;if(zT(l,e,i.trackByFn,t),l.updateIndexes(),i.hasEmptyBlock){let u=Sn(),c=l.length===0;if(Ye(r,u,c)){let d=n+2,f=Xa(r,d);if(c){let p=Xd(o,d),g=Wx(f,p,r);ul(f,ll(r,p,void 0,{dehydratedView:g}),0,gi(p,g))}else o.firstUpdatePass&&SM(f),qx(f,0)}}}finally{E(t)}}function Xa(e,t){return e[t]}function XT(e,t){if(e.length<=Q)return;let r=e[Q+t];r&&wb(r)}function JT(e,t){if(e.length<=Q)return;let r=e[Q+t];r&&yb(r)}function e1(e,t){return vi(e,t)}function t1(e,t){return zx(e,t)}function Xd(e,t){return aa(e,t)}function xD(e,t,n){let r=C();if(Ye(r,Sn(),t)){$();Ax(sr(),r,e,t,r[V],n)}return xD}function Jd(e,t,n,r,o){Ff(t,e,n,o?`class`:`style`,r)}function Ja(e,t,n,r){let o=C(),i=o[x],s=e+J,a=i.firstCreatePass?Uf(s,o,2,t,Of,da(),n,r):i.data[s];if(Kt(a)){let l=o[pt].tracingService;if(l&&l.componentCreate){let u=i.data[a.directiveStart+a.componentOffset];return l.componentCreate(Kx(u),()=>(sw(e,t,o,a,r),Ja))}}return sw(e,t,o,a,r),Ja}function sw(e,t,n,r,o){if(Pf(r,n,e,t,CD),$r(r)){let i=n[x];al(i,n,r),df(i,r,n)}o!=null&&_i(n,r)}function Yf(){let e=$(),n=Lf(re());return e.firstCreatePass&&Hf(e,n),Kc(n)&&Qc(),Yc(),n.classesWithoutHost!=null&&zS(n)&&Jd(e,n,C(),n.classesWithoutHost,!0),n.stylesWithoutHost!=null&&qS(n)&&Jd(e,n,C(),n.stylesWithoutHost,!1),Yf}function ml(e,t,n,r){return Ja(e,t,n,r),Yf(),ml}function Kf(e,t,n,r){let o=C(),i=o[x],s=e+J,a=i.firstCreatePass?KM(s,i,2,t,n,r):i.data[s];return Pf(a,o,e,t,CD),r!=null&&_i(o,a),Kf}function Qf(){return Kc(Lf(re()))&&Qc(),Yc(),Qf}function DD(e,t,n,r){return Kf(e,t,n,r),Qf(),DD}var CD=(e,t,n,r,o)=>(ei(!0),Yw(t[V],r,od()));function Xf(e,t,n){let r=C(),o=r[x],i=e+J,s=o.firstCreatePass?Uf(i,r,8,`ng-container`,Of,da(),t,n):o.data[i];if(Pf(s,r,e,`ng-container`,n1),$r(s)){let a=r[x];al(a,r,s),df(a,s,r)}return n!=null&&_i(r,s),Xf}function Jf(){let e=$(),n=Lf(re());return e.firstCreatePass&&Hf(e,n),Jf}function ED(e,t,n){return Xf(e,t,n),Jf(),ED}var n1=(e,t,n,r,o)=>(ei(!0),LI(t[V],``));function r1(){return C()}function vl(e,t,n){let r=C();if(Ye(r,Sn(),t)){$();Nx(sr(),r,e,t,r[V],n)}return vl}var li=void 0;function o1(e){let t=Math.floor(Math.abs(e)),n=e.toString().replace(/^[^.]*\.?/,``).length;return t===1&&n===0?1:5}var i1=[`en`,[[`a`,`p`],[`AM`,`PM`]],[[`AM`,`PM`]],[[`S`,`M`,`T`,`W`,`T`,`F`,`S`],[`Sun`,`Mon`,`Tue`,`Wed`,`Thu`,`Fri`,`Sat`],[`Sunday`,`Monday`,`Tuesday`,`Wednesday`,`Thursday`,`Friday`,`Saturday`],[`Su`,`Mo`,`Tu`,`We`,`Th`,`Fr`,`Sa`]],li,[[`J`,`F`,`M`,`A`,`M`,`J`,`J`,`A`,`S`,`O`,`N`,`D`],[`Jan`,`Feb`,`Mar`,`Apr`,`May`,`Jun`,`Jul`,`Aug`,`Sep`,`Oct`,`Nov`,`Dec`],[`January`,`February`,`March`,`April`,`May`,`June`,`July`,`August`,`September`,`October`,`November`,`December`]],li,[[`B`,`A`],[`BC`,`AD`],[`Before Christ`,`Anno Domini`]],0,[6,0],[`M/d/yy`,`MMM d, y`,`MMMM d, y`,`EEEE, MMMM d, y`],[`h:mm a`,`h:mm:ss a`,`h:mm:ss a z`,`h:mm:ss a zzzz`],[`{1}, {0}`,li,li,li],[`.`,`,`,`;`,`%`,`+`,`-`,`E`,`×`,`‰`,`∞`,`NaN`,`:`],[`#,##0.###`,`#,##0%`,`¤#,##0.00`,`#E0`],`USD`,`$`,`US Dollar`,{},`ltr`,o1];var vd=Object.create(null);function ze(e){let t=s1(e),n=aw(t);if(n)return n;let r=t.split(`-`)[0];if(n=aw(r),n)return n;if(r===`en`)return i1;throw new m(701,!1)}function aw(e){if(!(e in vd)){let t=tt.ng&&tt.ng.common&&tt.ng.common.locales&&tt.ng.common.locales[e];return t!==void 0&&(vd[e]=t),t}return vd[e]}var ue={LocaleId:0,DayPeriodsFormat:1,DayPeriodsStandalone:2,DaysFormat:3,DaysStandalone:4,MonthsFormat:5,MonthsStandalone:6,Eras:7,FirstDayOfWeek:8,WeekendRange:9,DateFormat:10,TimeFormat:11,DateTimeFormat:12,NumberSymbols:13,NumberFormats:14,CurrencyCode:15,CurrencySymbol:16,CurrencyName:17,Currencies:18,Directionality:19,PluralCase:20,ExtraData:21};function s1(e){return e.toLowerCase().replace(/_/g,`-`)}var Pi=`en-US`;function SD(e){typeof e==`string`&&e.toLowerCase().replace(/_/g,`-`)}function yl(e,t,n){let r=C(),o=$(),i=re();return bD(o,r,r[V],i,e,t,n),yl}function ID(e,t,n){let r=C(),o=$(),i=re();return(i.type&3||n)&&Xx(i,o,r,n,r[V],e,t,Kr(i,r,t)),ID}function bD(e,t,n,r,o,i,s){let a=!0,l=null;if((r.type&3||s)&&(l??=Kr(r,t,i),Xx(r,e,t,s,n,o,i,l)&&(a=!1)),a){let u=r.outputs?.[o],c=r.hostDirectiveOutputs?.[o];if(c&&c.length)for(let d=0;d<c.length;d+=2){let f=c[d],p=c[d+1];l??=Kr(r,t,i),$a(r,t,f,p,o,l)}if(u&&u.length)for(let d of u)l??=Kr(r,t,i),$a(r,t,d,o,o,l)}}function l1(e=1){return fy(e)}function wl(e,t,n,r){return yT(e,t,n,r),wl}function MD(e,t,n){return aD(e,t,n),MD}function ep(e){let t=C(),n=$(),r=ha();Jo(r+1);let o=$f(n,r);if(e.dirty&&Gv(t)===((o.metadata.flags&2)===2)){if(o.matches===null)e.reset([]);else{let i=uD(t,r);e.reset(i,_w),e.notifyOnChanges()}return!0}return!1}function tp(){return Vf(C(),ha())}function TD(e,t,n,r){return DT(e,aD(t,n,r)),TD}function u1(e=1){Jo(ha()+e)}function c1(e){return Ko(ed(),J+e)}function ba(e,t){return e<<17|t<<2}function hr(e){return e>>17&32767}function d1(e){return(e&2)==2}function f1(e,t){return e&131071|t<<17}function ef(e){return e|2}function no(e){return(e&131068)>>2}function yd(e,t){return e&-131069|t<<2}function p1(e){return(e&1)===1}function tf(e){return e|1}function h1(e,t,n,r,o,i){let s=i?t.classBindings:t.styleBindings,a=hr(s),l=no(s);e[r]=n;let u=!1,c;if(Array.isArray(n)){let d=n;c=d[1],(c===null||Br(d,c)>0)&&(u=!0)}else c=n;if(o)if(l!==0){let f=hr(e[a+1]);e[r+1]=ba(f,a),f!==0&&(e[f+1]=yd(e[f+1],r)),e[a+1]=f1(e[a+1],r)}else e[r+1]=ba(a,0),a!==0&&(e[a+1]=yd(e[a+1],r)),a=r;else e[r+1]=ba(l,0),a===0?a=r:e[l+1]=yd(e[l+1],r),l=r;u&&(e[r+1]=ef(e[r+1])),lw(e,c,r,!0),lw(e,c,r,!1),g1(t,c,e,r,i),s=ba(a,l),i?t.classBindings=s:t.styleBindings=s}function g1(e,t,n,r,o){let i=o?e.residualClasses:e.residualStyles;i!=null&&typeof t==`string`&&Br(i,t)>=0&&(n[r+1]=tf(n[r+1]))}function lw(e,t,n,r){let o=e[n+1],i=t===null,s=r?hr(o):no(o),a=!1;for(;s!==0&&(a===!1||i);){let l=e[s],u=e[s+1];m1(l,t)&&(a=!0,e[s+1]=r?tf(u):ef(u)),s=r?hr(u):no(u)}a&&(e[n+1]=r?ef(o):tf(o))}function m1(e,t){return e===null||t==null||(Array.isArray(e)?e[1]:e)===t?!0:Array.isArray(e)&&typeof t==`string`?Br(e,t)>=0:!1}var mt={textEnd:0,key:0,keyEnd:0,value:0,valueEnd:0};function v1(e){return e.substring(mt.key,mt.keyEnd)}function y1(e){return w1(e),_D(e,AD(e,0,mt.textEnd))}function _D(e,t){let n=mt.textEnd;return n===t?-1:(t=mt.keyEnd=x1(e,mt.key=t,n),AD(e,t,n))}function w1(e){mt.key=0,mt.keyEnd=0,mt.value=0,mt.valueEnd=0,mt.textEnd=e.length}function AD(e,t,n){for(;t<n&&e.charCodeAt(t)<=32;)t++;return t}function x1(e,t,n){for(;t<n&&e.charCodeAt(t)>32;)t++;return t}function xl(e,t,n){return RD(e,t,n,!1),xl}function ND(e,t){return RD(e,t,null,!0),ND}function D1(e){E1(_1,C1,e,!0)}function C1(e,t){for(let n=y1(t);n>=0;n=_D(t,n))ra(e,v1(t),!0)}function RD(e,t,n,r){let o=C(),i=$(),s=qr(2);if(i.firstUpdatePass&&OD(i,e,s,r),t!==ge&&Ye(o,s,t)){let a=i.data[Ve()];PD(i,a,o,o[V],e,o[s+1]=N1(t,n),r,s)}}function E1(e,t,n,r){let o=$(),i=qr(2);o.firstUpdatePass&&OD(o,null,i,r);let s=C();if(n!==ge&&Ye(s,i,n)){let a=o.data[Ve()];if(LD(a,r)&&!kD(o,i)){let l=r?a.classesWithoutHost:a.stylesWithoutHost;l!==null&&(n=Ks(l,n||``)),Jd(o,a,s,n,r)}else A1(o,a,s,s[V],s[i+1],s[i+1]=T1(e,t,n),r,i)}}function kD(e,t){return t>=e.expandoStartIndex}function OD(e,t,n,r){let o=e.data;if(o[n+1]===null){let i=o[Ve()],s=kD(e,n);LD(i,r)&&t===null&&!s&&(t=!1),t=S1(o,i,t,r),h1(o,i,t,n,s,r)}}function S1(e,t,n,r){let o=ly(e),i=r?t.residualClasses:t.residualStyles;if(o===null)(r?t.classBindings:t.styleBindings)===0&&(n=wd(null,e,t,n,r),n=xi(n,t.attrs,r),i=null);else{let s=t.directiveStylingLast;if(s===-1||e[s]!==o)if(n=wd(o,e,t,n,r),i===null){let l=I1(e,t,r);l!==void 0&&Array.isArray(l)&&(l=wd(null,e,t,l[1],r),l=xi(l,t.attrs,r),b1(e,t,r,l))}else i=M1(e,t,r)}return i!==void 0&&(r?t.residualClasses=i:t.residualStyles=i),n}function I1(e,t,n){let r=n?t.classBindings:t.styleBindings;if(no(r)!==0)return e[hr(r)]}function b1(e,t,n,r){let o=n?t.classBindings:t.styleBindings;e[hr(o)]=r}function M1(e,t,n){let r,o=t.directiveEnd;for(let i=1+t.directiveStylingLast;i<o;i++){let s=e[i].hostAttrs;r=xi(r,s,n)}return xi(r,t.attrs,n)}function wd(e,t,n,r,o){let i=null,s=n.directiveEnd,a=n.directiveStylingLast;for(a===-1?a=n.directiveStart:a++;a<s&&(i=t[a],r=xi(r,i.hostAttrs,o),i!==e);)a++;return e!==null&&(n.directiveStylingLast=a),r}function xi(e,t,n){let r=n?1:2,o=-1;if(t!==null)for(let i=0;i<t.length;i++){let s=t[i];typeof s==`number`?o=s:o===r&&(Array.isArray(e)||(e=e===void 0?[]:[``,e]),ra(e,s,n?!0:t[++i]))}return e===void 0?null:e}function T1(e,t,n){if(n==null||n===``)return be;let r=[],o=Re(n);if(Array.isArray(o))for(let i=0;i<o.length;i++)e(r,o[i],!0);else if(o instanceof Set)for(let i of o)e(r,i,!0);else if(typeof o==`object`)for(let i in o)Object.hasOwn(o,i)&&e(r,i,o[i]);else typeof o==`string`&&t(r,o);return r}function _1(e,t,n){let r=String(t);r!==``&&!r.includes(` `)&&ra(e,r,n)}function A1(e,t,n,r,o,i,s,a){o===ge&&(o=be);let l=0,u=0,c=0<o.length?o[0]:null,d=0<i.length?i[0]:null;for(;c!==null||d!==null;){let f=l<o.length?o[l+1]:void 0,p=u<i.length?i[u+1]:void 0,g=null,D;c===d?(l+=2,u+=2,f!==p&&(g=d,D=p)):d===null||c!==null&&c<d?(l+=2,g=c):(u+=2,g=d,D=p),g!==null&&PD(e,t,n,r,g,D,s,a),c=l<o.length?o[l]:null,d=u<i.length?i[u]:null}}function PD(e,t,n,r,o,i,s,a){if(!(t.type&3))return;let l=e.data,u=l[a+1];if(!el(p1(u)?uw(l,t,n,o,no(u),s):void 0)){el(i)||d1(u)&&(i=uw(l,null,n,o,a,s));Hb(r,s,zc(Ve(),n),o,i)}}function uw(e,t,n,r,o,i){let s=t===null,a;for(;o>0;){let l=e[o],u=Array.isArray(l),c=u?l[1]:l,d=c===null,f=n[o+1];f===ge&&(f=d?be:void 0);let p=d?oa(f,r):c===r?f:void 0;if(u&&!el(p)&&(p=oa(l,r)),el(p)&&(a=p,s))return a;let g=e[o+1];o=s?hr(g):no(g)}if(t!==null){let l=i?t.residualClasses:t.residualStyles;l!=null&&(a=oa(l,r))}return a}function el(e){return e!==void 0}function N1(e,t){return e==null||e===``||(typeof t==`string`?e=Re(e)+t:typeof e==`object`&&(e=Ho(Re(e)))),e}function LD(e,t){return(e.flags&(t?8:16))!==0}function R1(e,t=``){let n=C(),r=$(),o=e+J,i=r.firstCreatePass?io(r,o,1,t,null):r.data[o],s=k1(r,n,i,t);n[o]=s,va()&&_f(r,n,s,i),or(i,!1)}var k1=(e,t,n,r)=>(ei(!0),OI(t[V],r));function O1(e,t,n,r=``){return Ye(e,Sn(),n)?t+Be(n)+r:ge}function P1(e,t,n,r,o,i=``){let a=yi(e,fa(),n,o);return qr(2),a?t+Be(n)+r+Be(o)+i:ge}function L1(e,t,n,r,o,i,s,a=``){let u=Qx(e,fa(),n,o,s);return qr(3),u?t+Be(n)+r+Be(o)+i+Be(s)+a:ge}function F1(e,t,n,r,o,i,s,a,l,u=``){let d=AM(e,fa(),n,o,s,l);return qr(4),d?t+Be(n)+r+Be(o)+i+Be(s)+a+Be(l)+u:ge}function FD(e){return np(``,e),FD}function np(e,t,n){let r=C(),o=O1(r,e,t,n);return o!==ge&&Dl(r,Ve(),o),np}function jD(e,t,n,r,o){let i=C(),s=P1(i,e,t,n,r,o);return s!==ge&&Dl(i,Ve(),s),jD}function BD(e,t,n,r,o,i,s){let a=C(),l=L1(a,e,t,n,r,o,i,s);return l!==ge&&Dl(a,Ve(),l),BD}function UD(e,t,n,r,o,i,s,a,l){let u=C(),c=F1(u,e,t,n,r,o,i,s,a,l);return c!==ge&&Dl(u,Ve(),c),UD}function Dl(e,t,n){let r=zc(t,e);PI(e[V],r,n)}function HD(e,t,n){Ca(t)&&(t=t());let r=C();if(Ye(r,Sn(),t)){$();Ax(sr(),r,e,t,r[V],n)}return HD}function j1(e,t){let n=Ca(e);return n&&e.set(t),n}function VD(e,t){let n=C(),r=$(),o=re();return bD(r,n,n[V],o,e,t),VD}var $D={};function zD(e){ke(`NgLet`);let t=$(),n=C(),r=e+J;return or(io(t,r,128,null,null),!1),Qo(t,n,r,$D),zD}function B1(e){return Qo($(),C(),Ve(),e),e}function U1(e){let n=Ko(ed(),J+e);if(n===$D)throw new m(314,!1);return n}function cw(e,t,n){let r=$();r.firstCreatePass&&qD(t,r.data,r.blueprint,St(e),n)}function qD(e,t,n,r,o){if(e=we(e),Array.isArray(e))for(let i=0;i<e.length;i++)qD(e[i],t,n,r,o);else{let i=$(),s=C(),a=re(),l=Yn(e)?e:we(e.provide),u=Bc(e),c=a.providerIndexes&1048575,d=a.directiveStart,f=a.providerIndexes>>20;if(Yn(e)||!e.multi){let p=new cr(u,o,le,null),g=Dd(l,t,o?c:c+f,d);g===-1?(Sd(Fa(a,s),i,l),xd(i,e,t.length),t.push(l),a.directiveStart++,a.directiveEnd++,o&&(a.providerIndexes+=1048576),n.push(p),s.push(p)):(n[g]=p,s[g]=p)}else{let p=Dd(l,t,c+f,d),g=Dd(l,t,c,c+f),D=p>=0&&n[p],w=g>=0&&n[g];if(o&&!w||!o&&!D){Sd(Fa(a,s),i,l);let M=$1(o?V1:H1,n.length,o,r,u,e);!o&&w&&(n[g].providerFactory=M),xd(i,e,t.length,0),t.push(l),a.directiveStart++,a.directiveEnd++,o&&(a.providerIndexes+=1048576),n.push(M),s.push(M)}else{let M=GD(n[o?g:p],u,!o&&r);xd(i,e,p>-1?p:g,M)}!o&&r&&w&&n[g].componentProviders++}}}function xd(e,t,n,r){let o=Yn(t),i=Vv(t);if(o||i){let l=(i?we(t.useClass):t).prototype.ngOnDestroy;if(l){let u=e.destroyHooks||(e.destroyHooks=[]);if(!o&&t.multi){let c=u.indexOf(n);c===-1?u.push(n,[r,l]):u[c+1].push(r,l)}else u.push(n,l)}}}function GD(e,t,n){return n&&e.componentProviders++,e.multi.push(t)-1}function Dd(e,t,n,r){for(let o=n;o<r;o++)if(t[o]===e)return o;return-1}function H1(e,t,n,r,o){return nf(this.multi,[])}function V1(e,t,n,r,o){let i=this.multi,s;if(this.providerFactory){let a=this.providerFactory.componentProviders,l=di(r,r[x],this.providerFactory.index,o);s=l.slice(0,a),nf(i,s);for(let u=a;u<l.length;u++)s.push(l[u])}else s=[],nf(i,s);return s}function nf(e,t){for(let n=0;n<e.length;n++){let r=e[n];t.push(r())}return t}function $1(e,t,n,r,o,i){let s=new cr(e,n,le,null);return s.multi=[],s.index=t,s.componentProviders=0,GD(s,o,r&&!n),s}function z1(e,t){return n=>{n.providersResolver=(r,o)=>cw(r,o?o(e):e,!1),t&&(n.viewProvidersResolver=(r,o)=>cw(r,o?o(t):t,!0))}}function q1(e,t){let n=ir()+e,r=C();return r[n]===ge?dl(r,n,t()):_M(r,n)}function G1(e,t,n){return WD(C(),ir(),e,t,n)}function W1(e,t,n,r){return ZD(C(),ir(),e,t,n,r)}function Z1(e,t,n,r,o){return Y1(C(),ir(),e,t,n,r,o)}function rp(e,t){let n=e[t];return n===ge?void 0:n}function WD(e,t,n,r,o,i){let s=t+n;return Ye(e,s,o)?dl(e,s+1,i?r.call(i,o):r(o)):rp(e,s+1)}function ZD(e,t,n,r,o,i,s){let a=t+n;return yi(e,a,o,i)?dl(e,a+2,s?r.call(s,o,i):r(o,i)):rp(e,a+2)}function Y1(e,t,n,r,o,i,s,a){let l=t+n;return Qx(e,l,o,i,s)?dl(e,l+3,a?r.call(a,o,i,s):r(o,i,s)):rp(e,l+3)}function K1(e,t){let n=$(),r,o=e+J;n.firstCreatePass?(r=Q1(t,n.pipeRegistry),n.data[o]=r,r.onDestroy&&(n.destroyHooks??=[]).push(o,r.onDestroy)):r=n.data[o];let i=r.factory||(r.factory=wn(r.type,!0)),a=Ae(le);try{let l=La(!1),u=i();return La(l),Qo(n,C(),o,u),u}finally{Ae(a)}}function Q1(e,t){if(t)for(let n=t.length-1;n>=0;n--){let r=t[n];if(e===r.name)return r}}function X1(e,t,n){let r=e+J,o=C(),i=Ko(o,r);return YD(o,r)?WD(o,ir(),t,i.transform,n,i):i.transform(n)}function J1(e,t,n,r){let o=e+J,i=C(),s=Ko(i,o);return YD(i,o)?ZD(i,ir(),t,s.transform,n,r,s):s.transform(n,r)}function YD(e,t){return e[x].data[t].pure}function e_(e,t){return cl(e,t)}var KD=(()=>{class e{applicationErrorHandler=h($e);appRef=h(tn);taskService=h(It);ngZone=h(W);zonelessEnabled=h(Gr);tracing=h(At,{optional:!0});zoneIsDefined=typeof Zone<`u`&&!!Zone.root.run;schedulerTickApplyArgs=[{data:{__scheduler_tick__:!0}}];subscriptions=new he;innerNgZone=this.zoneIsDefined?this.ngZone._inner??null:null;scheduleInRootZone=!this.zonelessEnabled&&this.zoneIsDefined&&(h(xa,{optional:!0})??!1);cancelScheduledCallback=null;useMicrotaskScheduler=!1;runningTick=!1;pendingRenderTaskId=null;constructor(){this.subscriptions.add(this.appRef.afterTick.subscribe(()=>{let n=this.taskService.add();if(!this.runningTick&&(this.cleanup(),!this.zonelessEnabled||this.appRef.includeAllTestViews)){this.taskService.remove(n);return}this.switchToMicrotaskScheduler(),this.taskService.remove(n)})),this.subscriptions.add(this.ngZone.onUnstable.subscribe(()=>{this.runningTick||this.cleanup()}))}switchToMicrotaskScheduler(){this.ngZone.runOutsideAngular(()=>{let n=this.taskService.add();this.useMicrotaskScheduler=!0,queueMicrotask(()=>{this.useMicrotaskScheduler=!1,this.taskService.remove(n)})})}notify(n){if(!this.zonelessEnabled&&n===5)return;switch(n){case 0:case 2:this.appRef.dirtyFlags|=2;break;case 3:case 4:case 5:case 1:this.appRef.dirtyFlags|=4;break;case 6:this.appRef.dirtyFlags|=2;break;case 12:this.appRef.dirtyFlags|=16;break;case 13:this.appRef.dirtyFlags|=2;break;case 11:break;default:this.appRef.dirtyFlags|=8}if(this.appRef.tracingSnapshot=this.tracing?.snapshot(this.appRef.tracingSnapshot)??null,!this.shouldScheduleTick())return;let r=this.useMicrotaskScheduler?gy:ad;this.pendingRenderTaskId=this.taskService.add(),this.scheduleInRootZone?this.cancelScheduledCallback=Zone.root.run(()=>r(()=>this.tick())):this.cancelScheduledCallback=this.ngZone.runOutsideAngular(()=>r(()=>this.tick()))}shouldScheduleTick(){return!(this.appRef.destroyed||this.pendingRenderTaskId!==null||this.runningTick||this.appRef._runningTick||!this.zonelessEnabled&&this.innerNgZone!==null&&this.isInNgZone())}isInNgZone(){let n=Zone.current;for(;n;){if(n===this.innerNgZone)return!0;n=n.parent}return!1}tick(){if(this.runningTick||this.appRef.destroyed)return;if(this.appRef.dirtyFlags===0){this.cleanup();return}!this.zonelessEnabled&&this.appRef.dirtyFlags&7&&(this.appRef.dirtyFlags|=1);let n=this.taskService.add();try{this.ngZone.run(()=>{this.runningTick=!0,this.appRef._tick()},void 0,this.schedulerTickApplyArgs)}catch(r){this.applicationErrorHandler(r)}finally{this.taskService.remove(n),this.cleanup()}}ngOnDestroy(){this.subscriptions.unsubscribe(),this.cleanup()}cleanup(){if(this.runningTick=!1,this.cancelScheduledCallback?.(),this.cancelScheduledCallback=null,this.pendingRenderTaskId!==null){let n=this.pendingRenderTaskId;this.pendingRenderTaskId=null,this.taskService.remove(n)}}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();function QD(){return[{provide:Ct,useExisting:KD},{provide:W,useClass:Uo},{provide:Gr,useValue:!0}]}var op=(()=>{class e{compileModuleSync(n){return new Ya(n)}compileModuleAsync(n){return Promise.resolve(this.compileModuleSync(n))}clearCache(){}clearCacheFor(n){}getModuleId(n){}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();function t_(){return typeof $localize<`u`&&$localize.locale||Pi}var ao=new y(``,{factory:()=>h(ao,{optional:!0,skipSelf:!0})||t_()});var Li=class{destroyed=!1;listeners=null;errorHandler=h(Je,{optional:!0});isEmitting=!1;hasNullListeners=!1;destroyRef=h(De);constructor(){this.destroyRef.onDestroy(()=>{this.destroyed=!0,this.listeners=null})}subscribe(t){if(this.destroyed)throw new m(953,!1);return(this.listeners??=[]).push(t),{unsubscribe:()=>{let n=this.listeners?this.listeners.indexOf(t):-1;n>-1&&(this.isEmitting?(this.hasNullListeners=!0,this.listeners[n]=null):this.listeners.splice(n,1))}}}emit(t){if(this.destroyed){console.warn(et(953,!1));return}if(this.listeners===null)return;this.isEmitting=!0;let n=E(null);try{for(let r of this.listeners)try{r!==null&&r(t)}catch(o){this.errorHandler?.handleError(o)}}finally{this.hasNullListeners&&(this.hasNullListeners=!1,this.listeners&&n_(this.listeners)),E(n),this.isEmitting=!1}}};function n_(e){let t=e.length-1;for(;t>-1;)e[t]===null&&e.splice(t,1),t--}function Nt(e,t){return Oo(e,t?.equal)}function Y(e){return Ev(e)}var r_=e=>e;function ip(e,t){if(typeof e==`function`)return XD(uc(e,r_,t?.equal),void 0,t?.set);else return XD(uc(e.source,e.computation,e.equal),void 0,e.set)}function XD(e,t,n){let r=e[se],o=e;if(n!==void 0){let i=s=>cc(r,s);o.set=s=>n(s,i),o.update=s=>n(s(Y(e)),i)}else o.set=i=>cc(r,i),o.update=i=>Cv(r,i);return o.asReadonly=ti.bind(e),o}function a0(e,t){let n=Object.create(rf);n.value=e,n.transformFn=t?.transform;function r(){if($t(n),n.value===ro)throw new m(-950,null);return n.value}return r[se]=n,r}var El=class{attributeName;constructor(t){this.attributeName=t}__NG_ELEMENT_ID__=()=>Ci(this.attributeName);toString(){return`HostAttributeToken ${this.attributeName}`}};function ap(e){return v_(e)?e.default:e}function v_(e){return e&&typeof e==`object`&&`default`in e}function K3(e){return new Li}function JD(e,t){return a0(e,t)}function y_(e){return a0(ro,e)}var Nn=(JD.required=y_,JD);function l0(e,t){let n=Object.create(rf),r=new Li;n.value=e;function o(){return $t(n),e0(n.value),n.value}return o[se]=n,o.asReadonly=ti.bind(o),o.set=i=>{n.equal(n.value,i)||(zt(n,i),r.emit(i))},o.update=i=>{e0(n.value),o.set(i(n.value))},o.subscribe=r.subscribe.bind(r),o.destroyRef=r.destroyRef,o}function e0(e){if(e===ro)throw new m(952,!1)}function t0(e,t){return l0(e,t)}function w_(e){return l0(ro,e)}var Q3=(t0.required=w_,t0);function n0(e,t){return dD(t)}function x_(e,t){return fD(t)}var X3=(n0.required=x_,n0);var lo=(()=>{class e{static __NG_ELEMENT_ID__=C_}return e})();function C_(e){return E_(re(),C(),(e&16)===16)}function E_(e,t,n){if(Kt(e)&&!n){let r=ot(e.index,t);return new bn(r,r)}else if(e.type&175){let r=t[He];return new bn(r,t)}return null}var S_=(()=>{class e{zone=h(W);changeDetectionScheduler=h(Ct);applicationRef=h(tn);applicationErrorHandler=h($e);_onMicrotaskEmptySubscription;initialize(){this._onMicrotaskEmptySubscription||(this._onMicrotaskEmptySubscription=this.zone.onMicrotaskEmpty.subscribe({next:()=>{this.changeDetectionScheduler.runningTick||this.applicationRef._runningTick||this.zone.run(()=>{try{this.applicationRef.dirtyFlags|=1,this.applicationRef._tick()}catch(n){this.applicationErrorHandler(n)}})}}))}ngOnDestroy(){this._onMicrotaskEmptySubscription?.unsubscribe()}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();var I_=new y(``,{factory:()=>!1});function b_({ngZoneFactory:e,scheduleInRootZone:t}){return e??=()=>new W(O(v({},u0()),{scheduleInRootZone:t})),[{provide:Gr,useValue:!1},{provide:W,useFactory:e},{provide:Zt,multi:!0,useFactory:()=>{let n=h(S_,{optional:!0});return()=>n.initialize()}},{provide:Zt,multi:!0,useFactory:()=>{let n=h(M_);return()=>{n.initialize()}}},{provide:xa,useValue:t??sd}]}function e8(e){let t=e?.scheduleInRootZone,n=b_({ngZoneFactory:()=>{let r=u0(e);return r.scheduleInRootZone=t,r.shouldCoalesceEventChangeDetection&&ke(`NgZone_CoalesceEvent`),new W(r)},scheduleInRootZone:t});return nt([{provide:I_,useValue:!0},n])}function u0(e){return{enableLongStackTrace:!1,shouldCoalesceEventChangeDetection:e?.eventCoalescing??!1,shouldCoalesceRunChangeDetection:e?.runCoalescing??!1}}var M_=(()=>{class e{subscription=new he;initialized=!1;zone=h(W);pendingTasks=h(It);initialize(){if(this.initialized)return;this.initialized=!0;let n=null;!this.zone.isStable&&!this.zone.hasPendingMacrotasks&&!this.zone.hasPendingMicrotasks&&(n=this.pendingTasks.add()),this.zone.runOutsideAngular(()=>{this.subscription.add(this.zone.onStable.subscribe(()=>{W.assertNotInAngularZone(),queueMicrotask(()=>{n!==null&&!this.zone.hasPendingMacrotasks&&!this.zone.hasPendingMicrotasks&&(this.pendingTasks.remove(n),n=null)})}))}),this.subscription.add(this.zone.onUnstable.subscribe(()=>{W.assertInAngularZone(),n??=this.pendingTasks.add()}))}ngOnDestroy(){this.subscription.unsubscribe()}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();var sp=new y(``);var T_=new y(``);function Fi(e){return!e.moduleRef}function __(e){let t=Fi(e)?e.r3Injector:e.moduleRef.injector,n=t.get(W);return n.run(()=>{Fi(e)?e.r3Injector.resolveInjectorInitializers():e.moduleRef.resolveInjectorInitializers();let r=t.get($e),o;if(n.runOutsideAngular(()=>{o=n.onError.subscribe({next:r})}),Fi(e)){let i=()=>t.destroy(),s=e.platformInjector.get(sp);s.add(i),t.onDestroy(()=>{o.unsubscribe(),s.delete(i)})}else{let i=()=>e.moduleRef.destroy(),s=e.platformInjector.get(sp);s.add(i),e.moduleRef.onDestroy(()=>{ci(e.allPlatformModules,e.moduleRef),o.unsubscribe(),s.delete(i)})}return N_(r,n,()=>{let i=t.get(It),s=i.add(),a=t.get(Gf);return a.runInitializers(),a.donePromise.then(()=>{if(SD(t.get(ao,Pi)||Pi),!t.get(T_,!0))return Fi(e)?t.get(tn):(e.allPlatformModules.push(e.moduleRef),e.moduleRef);if(Fi(e)){let c=t.get(tn);return e.rootComponent!==void 0&&c.bootstrap(e.rootComponent),c}else return A_?.(e.moduleRef,e.allPlatformModules),e.moduleRef}).finally(()=>{i.remove(s)})})})}var A_;function N_(e,t,n){try{let r=n();return so(r)?r.catch(o=>{throw t.runOutsideAngular(()=>e(o)),o}):r}catch(r){throw t.runOutsideAngular(()=>e(r)),r}}var Cl=null;function R_(e=[],t){return xe.create({name:t,providers:[{provide:Go,useValue:`platform`},{provide:sp,useValue:/* @__PURE__ */ new Set([()=>Cl=null])},...e]})}function k_(e=[]){if(Cl)return Cl;let t=R_(e);return Cl=t,wD(),O_(t),t}function O_(e){let t=e.get(wa,null);de(e,()=>{t?.forEach(n=>n())})}function c0(e){let{rootComponent:t,appProviders:n,platformProviders:r,platformRef:o}=e;H(L.BootstrapApplicationStart);try{let i=o?.injector??k_(r);return __({r3Injector:new wi({providers:[QD(),xy,...n||[]],parent:i,debugName:``,runEnvironmentInitializers:!1}).injector,platformInjector:i,rootComponent:t})}catch(i){return Promise.reject(i)}finally{H(L.BootstrapApplicationEnd)}}function ji(e){return typeof e==`boolean`?e:e!=null&&e!==`false`}function lp(e){let t=xn(e);if(!t)return null;let n=new to(t);return{get selector(){return n.selector},get type(){return n.componentType},get inputs(){return n.inputs},get outputs(){return n.outputs},get ngContentSelectors(){return n.ngContentSelectors},get isStandalone(){return t.standalone},get isSignal(){return t.signals}}}function t8(){return!1}var d0=null;function Rt(){return d0}function up(e){d0??=e}var Bi=class{};var rn=(()=>{class e{historyGo(n){throw new Error(``)}static ɵfac=function(r){return new(r||e)};static ɵprov=b({token:e,factory:()=>h(f0),providedIn:`platform`})}return e})();var f0=(()=>{class e extends rn{_location;_history;_doc=h(Z);constructor(){super(),this._location=window.location,this._history=window.history}getBaseHrefFromDOM(){return Rt().getBaseHref(this._doc)}onPopState(n){let r=Rt().getGlobalEventTarget(this._doc,`window`);return r.addEventListener(`popstate`,n,!1),()=>r.removeEventListener(`popstate`,n)}onHashChange(n){let r=Rt().getGlobalEventTarget(this._doc,`window`);return r.addEventListener(`hashchange`,n,!1),()=>r.removeEventListener(`hashchange`,n)}get href(){return this._location.href}get protocol(){return this._location.protocol}get hostname(){return this._location.hostname}get port(){return this._location.port}get pathname(){return this._location.pathname}get search(){return this._location.search}get hash(){return this._location.hash}set pathname(n){this._location.pathname=n}pushState(n,r,o){this._history.pushState(n,r,o)}replaceState(n,r,o){this._history.replaceState(n,r,o)}forward(){this._history.forward()}back(){this._history.back()}historyGo(n=0){this._history.go(n)}getState(){return this._history.state}static ɵfac=function(r){return new(r||e)};static ɵprov=b({token:e,factory:()=>new e,providedIn:`platform`})}return e})();function Sl(e,t){return e?t?e.endsWith(`/`)?t.startsWith(`/`)?e+t.slice(1):e+t:t.startsWith(`/`)?e+t:`${e}/${t}`:e:t}function p0(e){let t=e.search(/#|\?|$/);return e[t-1]===`/`?e.slice(0,t-1)+e.slice(t):e}function wt(e){return e&&e[0]!==`?`?`?${e}`:e}var kt=(()=>{class e{historyGo(n){throw new Error(``)}static ɵfac=function(r){return new(r||e)};static ɵprov=b({token:e,factory:()=>h(g0),providedIn:`root`})}return e})();var cp=new y(``);var g0=(()=>{class e extends kt{_platformLocation;_baseHref;_removeListenerFns=[];constructor(n,r){super(),this._platformLocation=n,this._baseHref=r??this._platformLocation.getBaseHrefFromDOM()??h(Z).location?.origin??``}ngOnDestroy(){for(;this._removeListenerFns.length;)this._removeListenerFns.pop()()}onPopState(n){this._removeListenerFns.push(this._platformLocation.onPopState(n),this._platformLocation.onHashChange(n))}getBaseHref(){return this._baseHref}prepareExternalUrl(n){return Sl(this._baseHref,n)}path(n=!1){let r=this._platformLocation.pathname+wt(this._platformLocation.search),o=this._platformLocation.hash;return o&&n?`${r}${o}`:r}pushState(n,r,o,i){let s=this.prepareExternalUrl(o+wt(i));this._platformLocation.pushState(n,r,s)}replaceState(n,r,o,i){let s=this.prepareExternalUrl(o+wt(i));this._platformLocation.replaceState(n,r,s)}forward(){this._platformLocation.forward()}back(){this._platformLocation.back()}getState(){return this._platformLocation.getState()}historyGo(n=0){this._platformLocation.historyGo?.(n)}static ɵfac=function(r){return new(r||e)(S(rn),S(cp,8))};static ɵprov=b({token:e,factory:e.ɵfac,providedIn:`root`})}return e})();var mr=(()=>{class e{_subject=new oe;_basePath;_locationStrategy;_urlChangeListeners=[];_urlChangeSubscription=null;constructor(n){this._locationStrategy=n;let r=this._locationStrategy.getBaseHref();this._basePath=F_(p0(h0(r))),this._locationStrategy.onPopState(o=>{let i={url:this.path(!0),pop:!0,state:o.state,type:o.type};o.hasUAVisualTransition&&(i.hasUAVisualTransition=!0),this._subject.next(i)})}ngOnDestroy(){this._urlChangeSubscription?.unsubscribe(),this._urlChangeListeners=[]}path(n=!1){return this.normalize(this._locationStrategy.path(n))}getState(){return this._locationStrategy.getState()}isCurrentPathEqualTo(n,r=``){return this.path()==this.normalize(n+wt(r))}normalize(n){return e.stripTrailingSlash(L_(this._basePath,h0(n)))}prepareExternalUrl(n){return n&&n[0]!==`/`&&(n=`/`+n),this._locationStrategy.prepareExternalUrl(n)}go(n,r=``,o=null){this._locationStrategy.pushState(o,``,n,r),this._notifyUrlChangeListeners(this.prepareExternalUrl(n+wt(r)),o)}replaceState(n,r=``,o=null){this._locationStrategy.replaceState(o,``,n,r),this._notifyUrlChangeListeners(this.prepareExternalUrl(n+wt(r)),o)}forward(){this._locationStrategy.forward()}back(){this._locationStrategy.back()}historyGo(n=0){this._locationStrategy.historyGo?.(n)}onUrlChange(n){return this._urlChangeListeners.push(n),this._urlChangeSubscription??=this.subscribe(r=>{this._notifyUrlChangeListeners(r.url,r.state)}),()=>{let r=this._urlChangeListeners.indexOf(n);this._urlChangeListeners.splice(r,1),this._urlChangeListeners.length===0&&(this._urlChangeSubscription?.unsubscribe(),this._urlChangeSubscription=null)}}_notifyUrlChangeListeners(n=``,r){this._urlChangeListeners.forEach(o=>o(n,r))}subscribe(n,r,o){return this._subject.subscribe({next:n,error:r??void 0,complete:o??void 0})}static normalizeQueryParams=wt;static joinWithSlash=Sl;static stripTrailingSlash=p0;static ɵfac=function(r){return new(r||e)(S(kt))};static ɵprov=b({token:e,factory:()=>P_(),providedIn:`root`})}return e})();function P_(){return new mr(S(kt))}function L_(e,t){if(!e||!t.startsWith(e))return t;let n=t.substring(e.length);return n===``||[`/`,`;`,`?`,`#`].includes(n[0])?n:t}function h0(e){return e.replace(/\/index\.html$/,``)}function F_(e){if((/* @__PURE__ */ new RegExp(`^(https?:)?//`)).test(e)){let[,n]=e.split(/\/\/[^\/]+/);return n}return e}var mp=(()=>{class e extends kt{_platformLocation;_baseHref=``;_removeListenerFns=[];constructor(n,r){super(),this._platformLocation=n,r!=null&&(this._baseHref=r)}ngOnDestroy(){for(;this._removeListenerFns.length;)this._removeListenerFns.pop()()}onPopState(n){this._removeListenerFns.push(this._platformLocation.onPopState(n),this._platformLocation.onHashChange(n))}getBaseHref(){return this._baseHref}path(n=!1){let r=this._platformLocation.hash??`#`;return r.length>0?r.substring(1):r}prepareExternalUrl(n){let r=Sl(this._baseHref,n);return r.length>0?`#`+r:r}pushState(n,r,o,i){let s=this.prepareExternalUrl(o+wt(i))||this._platformLocation.pathname;this._platformLocation.pushState(n,r,s)}replaceState(n,r,o,i){let s=this.prepareExternalUrl(o+wt(i))||this._platformLocation.pathname;this._platformLocation.replaceState(n,r,s)}forward(){this._platformLocation.forward()}back(){this._platformLocation.back()}getState(){return this._platformLocation.getState()}historyGo(n=0){this._platformLocation.historyGo?.(n)}static ɵfac=function(r){return new(r||e)(S(rn),S(cp,8))};static ɵprov=b({token:e,factory:e.ɵfac})}return e})();var vp=(function(e){return e[e.Decimal=0]=`Decimal`,e[e.Percent=1]=`Percent`,e[e.Currency=2]=`Currency`,e[e.Scientific=3]=`Scientific`,e})(vp||{});var _e=(function(e){return e[e.Format=0]=`Format`,e[e.Standalone=1]=`Standalone`,e})(_e||{});var q=(function(e){return e[e.Narrow=0]=`Narrow`,e[e.Abbreviated=1]=`Abbreviated`,e[e.Wide=2]=`Wide`,e[e.Short=3]=`Short`,e})(q||{});var qe=(function(e){return e[e.Short=0]=`Short`,e[e.Medium=1]=`Medium`,e[e.Long=2]=`Long`,e[e.Full=3]=`Full`,e})(qe||{});var Oe={Decimal:0,Group:1,List:2,PercentSign:3,PlusSign:4,MinusSign:5,Exponential:6,SuperscriptingExponent:7,PerMille:8,Infinity:9,NaN:10,TimeSeparator:11,CurrencyDecimal:12,CurrencyGroup:13};function y0(e){return ze(e)[ue.LocaleId]}function w0(e,t,n){let r=ze(e);return st(st([r[ue.DayPeriodsFormat],r[ue.DayPeriodsStandalone]],t),n)}function x0(e,t,n){let r=ze(e);return st(st([r[ue.DaysFormat],r[ue.DaysStandalone]],t),n)}function D0(e,t,n){let r=ze(e);return st(st([r[ue.MonthsFormat],r[ue.MonthsStandalone]],t),n)}function C0(e,t){let r=ze(e)[ue.Eras];return st(r,t)}function Ui(e,t){return st(ze(e)[ue.DateFormat],t)}function Hi(e,t){return st(ze(e)[ue.TimeFormat],t)}function Vi(e,t){let r=ze(e)[ue.DateTimeFormat];return st(r,t)}function Ot(e,t){let n=ze(e),r=n[ue.NumberSymbols][t];if(typeof r>`u`){if(t===Oe.CurrencyDecimal)return n[ue.NumberSymbols][Oe.Decimal];if(t===Oe.CurrencyGroup)return n[ue.NumberSymbols][Oe.Group]}return r}function E0(e,t){return ze(e)[ue.NumberFormats][t]}function S0(e){if(!e[ue.ExtraData])throw new m(2303,!1)}function I0(e){let t=ze(e);return S0(t),(t[ue.ExtraData][2]||[]).map(r=>typeof r==`string`?dp(r):[dp(r[0]),dp(r[1])])}function b0(e,t,n){let r=ze(e);S0(r);return st(st([r[ue.ExtraData][0],r[ue.ExtraData][1]],t)||[],n)||[]}function st(e,t){for(let n=t;n>-1;n--)if(typeof e[n]<`u`)return e[n];throw new m(2304,!1)}function dp(e){let[t,n]=e.split(`:`);return{hours:+t,minutes:+n}}var j_=/^(\d{4,})-?(\d\d)-?(\d\d)(?:T(\d\d)(?::?(\d\d)(?::?(\d\d)(?:\.(\d+))?)?)?(Z|([+-])(\d\d):?(\d\d))?)?$/;var Il=Object.create(null);var B_=/((?:[^BEGHLMOSWYZabcdhmswyz']+)|(?:'(?:[^']|'')*')|(?:G{1,5}|y{1,4}|Y{1,4}|M{1,5}|L{1,5}|w{1,2}|W{1}|d{1,2}|E{1,6}|c{1,6}|a{1,5}|b{1,5}|B{1,5}|h{1,2}|H{1,2}|m{1,2}|s{1,2}|S{1,3}|z{1,4}|Z{1,5}|O{1,4}))([\s\S]*)/;var U_=256;function M0(e,t,n,r){let o=K_(e);H_(t),t=on(n,t)||t;let s=[],a;for(;t;)if(a=B_.exec(t),a){s=s.concat(a.slice(1));let c=s.pop();if(!c)break;t=c}else{s.push(t);break}let l=o.getTimezoneOffset();r&&(l=_0(r,l),o=Y_(o,r));let u=``;return s.forEach(c=>{let d=W_(c);u+=d?d(o,n,l):c===`''`?`'`:c.replace(/(^'|'$)/g,``).replace(/''/g,`'`)}),u}function H_(e){if(e.length>U_)throw new m(2300,!1)}function Al(e,t,n){let r=/* @__PURE__ */ new Date(0);return r.setFullYear(e,t,n),r.setHours(0,0,0),r}function on(e,t){let n=y0(e);if(Il[n]??=Object.create(null),Il[n][t])return Il[n][t];let r=``;switch(t){case`shortDate`:r=Ui(e,qe.Short);break;case`mediumDate`:r=Ui(e,qe.Medium);break;case`longDate`:r=Ui(e,qe.Long);break;case`fullDate`:r=Ui(e,qe.Full);break;case`shortTime`:r=Hi(e,qe.Short);break;case`mediumTime`:r=Hi(e,qe.Medium);break;case`longTime`:r=Hi(e,qe.Long);break;case`fullTime`:r=Hi(e,qe.Full);break;case`short`:let o=on(e,`shortTime`),i=on(e,`shortDate`);r=bl(Vi(e,qe.Short),[o,i]);break;case`medium`:let s=on(e,`mediumTime`),a=on(e,`mediumDate`);r=bl(Vi(e,qe.Medium),[s,a]);break;case`long`:let l=on(e,`longTime`),u=on(e,`longDate`);r=bl(Vi(e,qe.Long),[l,u]);break;case`full`:let c=on(e,`fullTime`),d=on(e,`fullDate`);r=bl(Vi(e,qe.Full),[c,d])}return r&&(Il[n][t]=r),r}function bl(e,t){return t&&(e=e.replace(/\{([^}]+)}/g,function(n,r){return Object.hasOwn(t,r)?t[r]:n})),e}function xt(e,t,n=`-`,r,o){let i=``;(e<0||o&&e<=0)&&(o?e=-e+1:(e=-e,i=n));let s=String(e);for(;s.length<t;)s=`0`+s;return r&&(s=s.slice(s.length-t)),i+s}function V_(e,t){return xt(e,3).substring(0,t)}function fe(e,t,n=0,r=!1,o=!1){return function(i,s){let a=$_(e,i);if((n>0||a>-n)&&(a+=n),e===3)a===0&&n===-12&&(a=12);else if(e===6)return V_(a,t);let l=Ot(s,Oe.MinusSign);return xt(a,t,l,r,o)}}function $_(e,t){switch(e){case 0:return t.getFullYear();case 1:return t.getMonth();case 2:return t.getDate();case 3:return t.getHours();case 4:return t.getMinutes();case 5:return t.getSeconds();case 6:return t.getMilliseconds();case 7:return t.getDay();default:throw new m(2301,!1)}}function X(e,t,n=_e.Format,r=!1){return function(o,i){return z_(o,i,e,t,n,r)}}function z_(e,t,n,r,o,i){switch(n){case 2:return D0(t,o,r)[e.getMonth()];case 1:return x0(t,o,r)[e.getDay()];case 0:let s=e.getHours(),a=e.getMinutes();if(i){let u=I0(t),c=b0(t,o,r),d=u.findIndex(f=>{if(Array.isArray(f)){let[p,g]=f,D=s>=p.hours&&a>=p.minutes,w=s<g.hours||s===g.hours&&a<g.minutes;if(p.hours<g.hours){if(D&&w)return!0}else if(D||w)return!0}else if(f.hours===s&&f.minutes===a)return!0;return!1});if(d!==-1)return c[d]}return w0(t,o,r)[s<12?0:1];case 3:return C0(t,r)[e.getFullYear()<=0?0:1];default:throw new m(2302,!1)}}function Ml(e){return function(t,n,r){let o=-1*r,i=Ot(n,Oe.MinusSign),s=o>0?Math.floor(o/60):Math.ceil(o/60);switch(e){case 0:return(o>=0?`+`:``)+xt(s,2,i)+xt(Math.abs(o%60),2,i);case 1:return`GMT`+(o>=0?`+`:``)+xt(s,1,i);case 2:return`GMT`+(o>=0?`+`:``)+xt(s,2,i)+`:`+xt(Math.abs(o%60),2,i);case 3:return r===0?`Z`:(o>=0?`+`:``)+xt(s,2,i)+`:`+xt(Math.abs(o%60),2,i);default:throw new m(2310,!1)}}}var q_=0;var _l=4;function G_(e){let t=Al(e,q_,1).getDay();return Al(e,0,1+(t<=_l?_l:_l+7)-t)}function T0(e){let t=e.getDay(),n=t===0?-3:_l-t;return Al(e.getFullYear(),e.getMonth(),e.getDate()+n)}function fp(e,t=!1){return function(n,r){let o;if(t){let i=new Date(n.getFullYear(),n.getMonth(),1).getDay()-1,s=n.getDate();o=1+Math.floor((s+i)/7)}else{let i=T0(n),s=G_(i.getFullYear()),a=i.getTime()-s.getTime();o=1+Math.round(a/6048e5)}return xt(o,e,Ot(r,Oe.MinusSign))}}function Tl(e,t=!1){return function(n,r){return xt(T0(n).getFullYear(),e,Ot(r,Oe.MinusSign),t)}}var pp=Object.create(null);function W_(e){if(pp[e])return pp[e];let t;switch(e){case`G`:case`GG`:case`GGG`:t=X(3,q.Abbreviated);break;case`GGGG`:t=X(3,q.Wide);break;case`GGGGG`:t=X(3,q.Narrow);break;case`y`:t=fe(0,1,0,!1,!0);break;case`yy`:t=fe(0,2,0,!0,!0);break;case`yyy`:t=fe(0,3,0,!1,!0);break;case`yyyy`:t=fe(0,4,0,!1,!0);break;case`Y`:t=Tl(1);break;case`YY`:t=Tl(2,!0);break;case`YYY`:t=Tl(3);break;case`YYYY`:t=Tl(4);break;case`M`:case`L`:t=fe(1,1,1);break;case`MM`:case`LL`:t=fe(1,2,1);break;case`MMM`:t=X(2,q.Abbreviated);break;case`MMMM`:t=X(2,q.Wide);break;case`MMMMM`:t=X(2,q.Narrow);break;case`LLL`:t=X(2,q.Abbreviated,_e.Standalone);break;case`LLLL`:t=X(2,q.Wide,_e.Standalone);break;case`LLLLL`:t=X(2,q.Narrow,_e.Standalone);break;case`w`:t=fp(1);break;case`ww`:t=fp(2);break;case`W`:t=fp(1,!0);break;case`d`:t=fe(2,1);break;case`dd`:t=fe(2,2);break;case`c`:case`cc`:t=fe(7,1);break;case`ccc`:t=X(1,q.Abbreviated,_e.Standalone);break;case`cccc`:t=X(1,q.Wide,_e.Standalone);break;case`ccccc`:t=X(1,q.Narrow,_e.Standalone);break;case`cccccc`:t=X(1,q.Short,_e.Standalone);break;case`E`:case`EE`:case`EEE`:t=X(1,q.Abbreviated);break;case`EEEE`:t=X(1,q.Wide);break;case`EEEEE`:t=X(1,q.Narrow);break;case`EEEEEE`:t=X(1,q.Short);break;case`a`:case`aa`:case`aaa`:t=X(0,q.Abbreviated);break;case`aaaa`:t=X(0,q.Wide);break;case`aaaaa`:t=X(0,q.Narrow);break;case`b`:case`bb`:case`bbb`:t=X(0,q.Abbreviated,_e.Standalone,!0);break;case`bbbb`:t=X(0,q.Wide,_e.Standalone,!0);break;case`bbbbb`:t=X(0,q.Narrow,_e.Standalone,!0);break;case`B`:case`BB`:case`BBB`:t=X(0,q.Abbreviated,_e.Format,!0);break;case`BBBB`:t=X(0,q.Wide,_e.Format,!0);break;case`BBBBB`:t=X(0,q.Narrow,_e.Format,!0);break;case`h`:t=fe(3,1,-12);break;case`hh`:t=fe(3,2,-12);break;case`H`:t=fe(3,1);break;case`HH`:t=fe(3,2);break;case`m`:t=fe(4,1);break;case`mm`:t=fe(4,2);break;case`s`:t=fe(5,1);break;case`ss`:t=fe(5,2);break;case`S`:t=fe(6,1);break;case`SS`:t=fe(6,2);break;case`SSS`:t=fe(6,3);break;case`Z`:case`ZZ`:case`ZZZ`:t=Ml(0);break;case`ZZZZZ`:t=Ml(3);break;case`O`:case`OO`:case`OOO`:case`z`:case`zz`:case`zzz`:t=Ml(1);break;case`OOOO`:case`ZZZZ`:case`zzzz`:t=Ml(2);break;default:return null}return pp[e]=t,t}function _0(e,t){e=e.replace(/:/g,``);let n=Date.parse(`Jan 01, 1970 00:00:00 `+e)/6e4;return isNaN(n)?t:n}function Z_(e,t){return e=new Date(e.getTime()),e.setMinutes(e.getMinutes()+t),e}function Y_(e,t,n){let o=e.getTimezoneOffset();return Z_(e,-1*(_0(t,o)-o))}function K_(e){if(m0(e))return e;if(typeof e==`number`&&!isNaN(e))return new Date(e);if(typeof e==`string`){if(e=e.trim(),/^(\d{4}(-\d{1,2}(-\d{1,2})?)?)$/.test(e)){let[o,i=1,s=1]=e.split(`-`).map(a=>+a);return Al(o,i-1,s)}let n=parseFloat(e);if(!isNaN(e-n))return new Date(n);let r;if(r=e.match(j_))return Q_(r)}let t=new Date(e);if(!m0(t))throw new m(2311,!1);return t}function Q_(e){let t=/* @__PURE__ */ new Date(0),n=0,r=0,o=e[8]?t.setUTCFullYear:t.setFullYear,i=e[8]?t.setUTCHours:t.setHours;e[9]&&(n=Number(e[9]+e[10]),r=Number(e[9]+e[11])),o.call(t,Number(e[1]),Number(e[2])-1,Number(e[3]));let s=Number(e[4]||0)-n,a=Number(e[5]||0)-r,l=Number(e[6]||0),u=Math.floor(parseFloat(`0.`+(e[7]||0))*1e3);return i.call(t,s,a,l,u),t}function m0(e){return e instanceof Date&&!isNaN(e.valueOf())}var X_=/^(\d+)?\.((\d+)(-(\d+))?)?$/;var v0=22;var Nl=`.`;var $i=`0`;var J_=`;`;var eA=`,`;var hp=`#`;function tA(e,t,n,r,o,i,s=!1){let a=``,l=!1;if(!isFinite(e))a=Ot(n,Number.isNaN(e)?Oe.NaN:Oe.Infinity);else{let u=oA(e);s&&(u=rA(u));let c=t.minInt,d=t.minFrac,f=t.maxFrac;if(i){let R=i.match(X_);if(R===null)throw new m(2306,!1);let pe=R[1],Bt=R[3],ut=R[5];pe!=null&&(c=gp(pe)),Bt!=null&&(d=gp(Bt)),ut!=null?f=gp(ut):Bt!=null&&d>f&&(f=d);let Ut=100;if(c>Ut||d>Ut||f>Ut)throw new m(2306,!1)}iA(u,d,f);let p=u.digits,g=u.integerLen,D=u.exponent,w=[];for(l=p.every(R=>!R);g<c;g++)p.unshift(0);for(;g<0;g++)p.unshift(0);g>0?w=p.splice(g,p.length):(w=p,p=[0]);let M=[];for(p.length>=t.lgSize&&M.unshift(p.splice(-t.lgSize,p.length).join(``));p.length>t.gSize;)M.unshift(p.splice(-t.gSize,p.length).join(``));p.length&&M.unshift(p.join(``)),a=M.join(Ot(n,r)),w.length&&(a+=Ot(n,o)+w.join(``)),D&&(a+=Ot(n,Oe.Exponential)+`+`+D)}return e<0&&!l?a=t.negPre+a+t.negSuf:a=t.posPre+a+t.posSuf,a}function A0(e,t,n){return tA(e,nA(E0(t,vp.Decimal),Ot(t,Oe.MinusSign)),t,Oe.Group,Oe.Decimal,n)}function nA(e,t=`-`){let n={minInt:1,minFrac:0,maxFrac:0,posPre:``,posSuf:``,negPre:``,negSuf:``,gSize:0,lgSize:0},r=e.split(J_),o=r[0],i=r[1],s=o.indexOf(Nl)!==-1?o.split(Nl):[o.substring(0,o.lastIndexOf($i)+1),o.substring(o.lastIndexOf($i)+1)],a=s[0],l=s[1]||``;n.posPre=a.substring(0,a.indexOf(hp));for(let c=0;c<l.length;c++){let d=l.charAt(c);d===$i?n.minFrac=n.maxFrac=c+1:d===hp?n.maxFrac=c+1:n.posSuf+=d}let u=a.split(eA);if(n.gSize=u[1]?u[1].length:0,n.lgSize=u[2]||u[1]?(u[2]||u[1]).length:0,i){let c=o.length-n.posPre.length-n.posSuf.length,d=i.indexOf(hp);n.negPre=i.substring(0,d).replace(/'/g,``),n.negSuf=i.slice(d+c).replace(/'/g,``)}else n.negPre=t+n.posPre,n.negSuf=n.posSuf;return n}function rA(e){if(e.digits[0]===0)return e;let t=e.digits.length-e.integerLen;return e.exponent?e.exponent+=2:(t===0?e.digits.push(0,0):t===1&&e.digits.push(0),e.integerLen+=2),e}function oA(e){let t=Math.abs(e)+``,n=0,r,o,i,s,a;for((o=t.indexOf(Nl))>-1&&(t=t.replace(Nl,``)),(i=t.search(/e/i))>0?(o<0&&(o=i),o+=+t.slice(i+1),t=t.substring(0,i)):o<0&&(o=t.length),i=0;t.charAt(i)===$i;i++);if(i===(a=t.length))r=[0],o=1;else{for(a--;t.charAt(a)===$i;)a--;for(o-=i,r=[],s=0;i<=a;i++,s++)r[s]=Number(t.charAt(i))}return o>v0&&(r=r.splice(0,v0-1),n=o-1,o=1),{digits:r,exponent:n,integerLen:o}}function iA(e,t,n){if(t>n)throw new m(2307,!1);let r=e.digits,o=r.length-e.integerLen,i=Math.min(Math.max(t,o),n),s=i+e.integerLen,a=r[s];if(s>0){r.splice(Math.max(e.integerLen,s));for(let d=s;d<r.length;d++)r[d]=0}else{o=Math.max(0,o),e.integerLen=1,r.length=Math.max(1,s=i+1),r[0]=0;for(let d=1;d<s;d++)r[d]=0}if(a>=5)if(s-1<0){for(let d=0;d>s;d--)r.unshift(0),e.integerLen++;r.unshift(1),e.integerLen++}else r[s-1]++;for(;o<Math.max(0,i);o++)r.push(0);let l=i!==0,u=t+e.integerLen,c=r.reduceRight(function(d,f,p,g){return f=f+d,g[p]=f<10?f:f-10,l&&(g[p]===0&&p>=u?g.pop():l=!1),f>=10?1:0},0);c&&(r.unshift(c),e.integerLen++)}function gp(e){let t=parseInt(e);if(isNaN(t))throw new m(2305,!1);return t}var sA=(()=>{class e{_viewContainerRef;_viewRef=null;ngTemplateOutletContext=null;ngTemplateOutlet=null;ngTemplateOutletInjector=null;injector=h(xe);constructor(n){this._viewContainerRef=n}ngOnChanges(n){if(this._shouldRecreateView(n)){let r=this._viewContainerRef;if(this._viewRef&&r.remove(r.indexOf(this._viewRef)),!this.ngTemplateOutlet){this._viewRef=null;return}let o=this._createContextForwardProxy();this._viewRef=r.createEmbeddedView(this.ngTemplateOutlet,o,{injector:this._getInjector()})}}_getInjector(){return this.ngTemplateOutletInjector===`outlet`?this.injector:this.ngTemplateOutletInjector??void 0}_shouldRecreateView(n){return!!n.ngTemplateOutlet||!!n.ngTemplateOutletInjector}_createContextForwardProxy(){return new Proxy({},{set:(n,r,o)=>this.ngTemplateOutletContext?Reflect.set(this.ngTemplateOutletContext,r,o):!1,get:(n,r,o)=>{if(this.ngTemplateOutletContext)return Reflect.get(this.ngTemplateOutletContext,r,o)}})}static ɵfac=function(r){return new(r||e)(le(_n))};static ɵdir=An({type:e,selectors:[[``,`ngTemplateOutlet`,``]],inputs:{ngTemplateOutletContext:`ngTemplateOutletContext`,ngTemplateOutlet:`ngTemplateOutlet`,ngTemplateOutletInjector:`ngTemplateOutletInjector`},features:[Tn]})}return e})();function N0(e,t){return new m(2100,!1)}var aA=`mediumDate`;var R0=new y(``);var k0=new y(``);var lA=(()=>{class e{locale;defaultTimezone;defaultOptions;constructor(n,r,o){this.locale=n,this.defaultTimezone=r,this.defaultOptions=o}transform(n,r,o,i){if(n==null||n===``||n!==n)return null;try{let s=r??this.defaultOptions?.dateFormat??aA,a=o??this.defaultOptions?.timezone??this.defaultTimezone??void 0;return M0(n,s,i||this.locale,a)}catch(s){throw N0(e,s.message)}}static ɵfac=function(r){return new(r||e)(le(ao,16),le(R0,24),le(k0,24))};static ɵpipe=pl({name:`date`,type:e,pure:!0})}return e})();var uA=(()=>{class e{_locale;constructor(n){this._locale=n}transform(n,r,o){if(!cA(n))return null;o||=this._locale;try{return A0(dA(n),o,r)}catch(i){throw N0(e,i.message)}}static ɵfac=function(r){return new(r||e)(le(ao,16))};static ɵpipe=pl({name:`number`,type:e,pure:!0})}return e})();function cA(e){return!(e==null||e===``||e!==e)}function dA(e){if(typeof e==`string`&&!isNaN(Number(e)-parseFloat(e)))return Number(e);if(typeof e!=`number`)throw new m(2309,!1);return e}function zi(e,t){t=encodeURIComponent(t);for(let n of e.split(`;`)){let r=n.indexOf(`=`),[o,i]=r==-1?[n,``]:[n.slice(0,r),n.slice(r+1)];if(o.trim()!==t)continue;let s=i;try{s=decodeURIComponent(i)}catch(a){}return s.length>1&&s[0]===`"`&&s[s.length-1]===`"`&&(s=s.slice(1,-1)),s}return null}var O0=`browser`;var P0=(()=>{class e{static ɵprov=b({token:e,providedIn:`root`,factory:()=>new yp(h(Z),window)})}return e})();var yp=class{document;window;offset=()=>[0,0];constructor(t,n){this.document=t,this.window=n}setOffset(t){Array.isArray(t)?this.offset=()=>t:this.offset=t}getScrollPosition(){return[this.window.scrollX,this.window.scrollY]}scrollToPosition(t,n){this.window.scrollTo(O(v({},n),{left:t[0],top:t[1]}))}scrollToAnchor(t,n){let r=mA(this.document,t);r&&(this.scrollToElement(r,n),r.focus({preventScroll:!0}))}setHistoryScrollRestoration(t){try{this.window.history.scrollRestoration=t}catch(n){console.warn(et(2400,!1))}}scrollToElement(t,n){let r=t.getBoundingClientRect(),o=r.left+this.window.pageXOffset,i=r.top+this.window.pageYOffset,s=this.offset();this.window.scrollTo(O(v({},n),{left:o-s[0],top:i-s[1]}))}};function mA(e,t){let n=e.getElementById(t)||e.getElementsByName(t)[0];if(n)return n;if(typeof e.createTreeWalker==`function`&&e.body&&typeof e.body.attachShadow==`function`){let r=e.createTreeWalker(e.body,NodeFilter.SHOW_ELEMENT),o=r.currentNode;for(;o;){let i=o.shadowRoot;if(i){let s=i.getElementById(t)||i.querySelector(`[name="${CSS.escape(t)}"]`);if(s)return s}o=r.nextNode()}}return null}var qi=class{_doc;constructor(t){this._doc=t}manager};var Rl=(()=>{class e extends qi{constructor(n){super(n)}supports(n){return!0}addEventListener(n,r,o,i){return n.addEventListener(r,o,i),()=>this.removeEventListener(n,r,o,i)}removeEventListener(n,r,o,i){return n.removeEventListener(r,o,i)}static ɵfac=function(r){return new(r||e)(S(Z))};static ɵprov=b({token:e,factory:e.ɵfac})}return e})();var Pl=new y(``);var Cp=(()=>{class e{_zone;_plugins;_eventNameToPlugin=/* @__PURE__ */ new Map;constructor(n,r){this._zone=r,n.forEach(s=>{s.manager=this});let o=n.filter(s=>!(s instanceof Rl));this._plugins=o.slice().reverse();let i=n.find(s=>s instanceof Rl);i&&this._plugins.push(i)}addEventListener(n,r,o,i){return this._findPluginFor(r).addEventListener(n,r,o,i)}getZone(){return this._zone}_findPluginFor(n){let r=this._eventNameToPlugin.get(n);if(r)return r;if(r=this._plugins.find(i=>i.supports(n)),!r)throw new m(-5101,!1);return this._eventNameToPlugin.set(n,r),r}static ɵfac=function(r){return new(r||e)(S(Pl),S(W))};static ɵprov=b({token:e,factory:e.ɵfac})}return e})();var wp=`ng-app-id`;function L0(e){for(let t of e)t.remove()}function F0(e,t){let n=t.createElement(`style`);return n.textContent=e,n}function yA(e,t,n,r){let o=e.head?.querySelectorAll(`style[${wp}="${t}"],link[${wp}="${t}"]`);if(!o||o.length===0)return!1;for(let i of o)i.removeAttribute(wp),i instanceof HTMLLinkElement?r.set(i.href.slice(i.href.lastIndexOf(`/`)+1),{usage:0,elements:[i]}):i.textContent&&n.set(i.textContent,{usage:0,elements:[i]});return!0}function Dp(e,t){let n=t.createElement(`link`);return n.setAttribute(`rel`,`stylesheet`),n.setAttribute(`href`,e),n}var Ep=(()=>{class e{doc;appId;nonce;inline=/* @__PURE__ */ new Map;external=/* @__PURE__ */ new Map;hosts=/* @__PURE__ */ new Set;constructor(n,r,o,i={}){this.doc=n,this.appId=r,this.nonce=o,yA(n,r,this.inline,this.external)&&this.hosts.add(n.head)}addStyles(n,r){for(let o of n)this.addUsage(o,this.inline,F0);r?.forEach(o=>this.addUsage(o,this.external,Dp))}removeStyles(n,r){for(let o of n)this.removeUsage(o,this.inline);r?.forEach(o=>this.removeUsage(o,this.external))}addUsage(n,r,o){let i=r.get(n);i?i.usage++:r.set(n,{usage:1,elements:[...this.hosts].map(s=>this.addElement(s,o(n,this.doc)))})}removeUsage(n,r){let o=r.get(n);o&&(o.usage--,o.usage<=0&&(L0(o.elements),r.delete(n)))}ngOnDestroy(){for(let[,{elements:n}]of[...this.inline,...this.external])L0(n);this.hosts.clear()}addHost(n){if(!this.hosts.has(n)){this.hosts.add(n);for(let[r,{elements:o}]of this.inline)o.push(this.addElement(n,F0(r,this.doc)));for(let[r,{elements:o}]of this.external)o.push(this.addElement(n,Dp(r,this.doc)))}}removeHost(n){this.hosts.delete(n);for(let r of[...this.inline.values(),...this.external.values()]){let o=[];for(let i of r.elements)i.parentNode===n?i.remove():o.push(i);r.elements=o}}addElement(n,r){return this.nonce&&r.setAttribute(`nonce`,this.nonce),n.appendChild(r)}static ɵfac=function(r){return new(r||e)(S(Z),S(ni),S(oi,8),S(ri))};static ɵprov=b({token:e,factory:e.ɵfac})}return e})();var xp={svg:`http://www.w3.org/2000/svg`,xhtml:`http://www.w3.org/1999/xhtml`,xlink:`http://www.w3.org/1999/xlink`,xml:`http://www.w3.org/XML/1998/namespace`,xmlns:`http://www.w3.org/2000/xmlns/`,math:`http://www.w3.org/1998/Math/MathML`};var Sp=/%COMP%/g;var B0=`%COMP%`;var wA=`_nghost-${B0}`;var xA=`_ngcontent-${B0}`;var DA=!0;var CA=new y(``,{factory:()=>DA});var EA=new y(``);function SA(e){return xA.replace(Sp,e)}function IA(e){return wA.replace(Sp,e)}function U0(e,t){return t.map(n=>n.replace(Sp,e))}var Ip=(()=>{class e{eventManager;sharedStylesHost;appId;removeStylesOnCompDestroy;doc;ngZone;nonce;tracingService;rendererByCompId=/* @__PURE__ */ new Map;defaultRenderer;cssVarNamespace;constructor(n,r,o,i,s,a,l=null,u=null,c=null){this.eventManager=n,this.sharedStylesHost=r,this.appId=o,this.removeStylesOnCompDestroy=i,this.doc=s,this.ngZone=a,this.nonce=l,this.tracingService=u,this.cssVarNamespace=c??``,this.defaultRenderer=new Gi(n,s,a,this.tracingService,this.cssVarNamespace)}createRenderer(n,r){if(!n||!r)return this.defaultRenderer;let o=this.getOrCreateRenderer(n,r);return o instanceof Ol?o.applyToHost(n):o instanceof Wi&&o.applyStyles(),o}getOrCreateRenderer(n,r){let o=this.rendererByCompId,i=o.get(r.id);if(!i){let s=this.doc,a=this.ngZone,l=this.eventManager,u=this.sharedStylesHost,c=this.removeStylesOnCompDestroy,d=this.tracingService;switch(r.encapsulation){case vt.Emulated:i=new Ol(l,u,r,this.appId,c,s,a,d,this.cssVarNamespace);break;case vt.ShadowDom:return new kl(l,n,r,s,a,this.nonce,d,this.cssVarNamespace,u);case vt.ExperimentalIsolatedShadowDom:return new kl(l,n,r,s,a,this.nonce,d,this.cssVarNamespace);default:i=new Wi(l,u,r,c,s,a,d,this.cssVarNamespace)}o.set(r.id,i)}return i}ngOnDestroy(){this.rendererByCompId.clear()}componentReplaced(n){this.rendererByCompId.delete(n)}static ɵfac=function(r){return new(r||e)(S(Cp),S(gr),S(ni),S(CA),S(Z),S(W),S(oi),S(At,8),S(EA,8))};static ɵprov=b({token:e,factory:e.ɵfac})}return e})();var Gi=class{eventManager;doc;ngZone;tracingService;cssVarNamespace;data=Object.create(null);throwOnSyntheticProps=!0;constructor(t,n,r,o,i=``){this.eventManager=t,this.doc=n,this.ngZone=r,this.tracingService=o,this.cssVarNamespace=i}destroy(){}destroyNode=null;createElement(t,n){return n?this.doc.createElementNS(xp[n]||n,t):this.doc.createElement(t)}createComment(t){return this.doc.createComment(t)}createText(t){return this.doc.createTextNode(t)}appendChild(t,n){(j0(t)?t.content:t).appendChild(n)}insertBefore(t,n,r){if(t){let o=j0(t)?t.content:t;if(r!=null&&r.parentNode!==o)throw new m(-5106,!1);o.insertBefore(n,r)}}removeChild(t,n){n.remove()}selectRootElement(t,n){let r=typeof t==`string`?this.doc.querySelector(t):t;if(!r)throw new m(-5104,!1);return n||(r.textContent=``),r}parentNode(t){return t.parentNode}nextSibling(t){return t.nextSibling}setAttribute(t,n,r,o){if(o){n=o+`:`+n;let i=xp[o];i?t.setAttributeNS(i,n,r):t.setAttribute(n,r)}else t.setAttribute(n,r)}removeAttribute(t,n,r){if(r){let o=xp[r];o?t.removeAttributeNS(o,n):t.removeAttribute(`${r}:${n}`)}else t.removeAttribute(n)}addClass(t,n){t.classList.add(n)}removeClass(t,n){t.classList.remove(n)}setStyle(t,n,r,o){let i=n.startsWith(`--`);i&&(n=n.replace(`%NS%`,this.cssVarNamespace)),i||o&(Mt.DashCase|Mt.Important)?t.style.setProperty(n,r,o&Mt.Important?`important`:``):t.style[n]=r}removeStyle(t,n,r){let o=n.startsWith(`--`);o&&(n=n.replace(`%NS%`,this.cssVarNamespace)),o||r&Mt.DashCase?t.style.removeProperty(n):t.style[n]=``}setProperty(t,n,r){t!=null&&(t[n]=r)}setValue(t,n){t.nodeValue=n}listen(t,n,r,o){if(typeof t==`string`&&(t=Rt().getGlobalEventTarget(this.doc,t),!t))throw new m(-5102,!1);let i=this.decoratePreventDefault(r);return this.tracingService?.wrapEventListener&&(i=this.tracingService.wrapEventListener(t,n,i)),this.eventManager.addEventListener(t,n,i,o)}decoratePreventDefault(t){return n=>{if(n===`__ngUnwrap__`)return t;t(n)===!1&&n.preventDefault()}}};function j0(e){return e.tagName===`TEMPLATE`&&e.content!==void 0}var kl=class extends Gi{hostEl;sharedStylesHost;shadowRoot;constructor(t,n,r,o,i,s,a,l,u){super(t,o,i,a,l),this.hostEl=n,this.sharedStylesHost=u,this.shadowRoot=n.attachShadow({mode:`open`}),this.sharedStylesHost&&this.sharedStylesHost.addHost(this.shadowRoot);let c=r.styles;c=U0(r.id,c).map(f=>f.replace(/%NS%/g,l));for(let f of c){let p=document.createElement(`style`);s&&p.setAttribute(`nonce`,s),p.textContent=f,this.shadowRoot.appendChild(p)}let d=r.getExternalStyles?.();if(d)for(let f of d){let p=Dp(f,o);s&&p.setAttribute(`nonce`,s),this.shadowRoot.appendChild(p)}}nodeOrShadowRoot(t){return t===this.hostEl?this.shadowRoot:t}appendChild(t,n){return super.appendChild(this.nodeOrShadowRoot(t),n)}insertBefore(t,n,r){return super.insertBefore(this.nodeOrShadowRoot(t),n,r)}removeChild(t,n){return super.removeChild(null,n)}parentNode(t){return this.nodeOrShadowRoot(super.parentNode(this.nodeOrShadowRoot(t)))}destroy(){this.sharedStylesHost&&this.sharedStylesHost.removeHost(this.shadowRoot)}};var Wi=class extends Gi{sharedStylesHost;removeStylesOnCompDestroy;styles;styleUrls;constructor(t,n,r,o,i,s,a,l,u){super(t,i,s,a,l),this.sharedStylesHost=n,this.removeStylesOnCompDestroy=o;let c=r.styles,d=u?U0(u,c):c;this.styles=d.map(f=>f.replace(/%NS%/g,l)),this.styleUrls=r.getExternalStyles?.(u)}applyStyles(){this.sharedStylesHost.addStyles(this.styles,this.styleUrls)}destroy(){this.removeStylesOnCompDestroy&&Jt.size===0&&this.sharedStylesHost.removeStyles(this.styles,this.styleUrls)}};var Ol=class extends Wi{contentAttr;hostAttr;constructor(t,n,r,o,i,s,a,l,u){let c=o+`-`+r.id;super(t,n,r,i,s,a,l,u,c),this.contentAttr=SA(c),this.hostAttr=IA(c)}applyToHost(t){this.applyStyles(),this.setAttribute(t,this.hostAttr,``)}createElement(t,n){let r=super.createElement(t,n);return super.setAttribute(r,this.contentAttr,``),r}};var Ll=class e extends Bi{supportsDOMEvents=!0;static makeCurrent(){up(new e)}onAndCancel(t,n,r,o){return t.addEventListener(n,r,o),()=>{t.removeEventListener(n,r,o)}}dispatchEvent(t,n){t.dispatchEvent(n)}remove(t){t.remove()}createElement(t,n){return n=n||this.getDefaultDocument(),n.createElement(t)}createHtmlDocument(){return document.implementation.createHTMLDocument(`fakeTitle`)}getDefaultDocument(){return document}isElementNode(t){return t.nodeType===Node.ELEMENT_NODE}isShadowRoot(t){return t instanceof DocumentFragment}getGlobalEventTarget(t,n){return n===`window`?window:n===`document`?t:n===`body`?t.body:null}getBaseHref(t){let n=bA();return n==null?null:MA(n)}resetBaseElement(){Zi=null}getUserAgent(){return window.navigator.userAgent}getCookie(t){return zi(document.cookie,t)}};var Zi=null;function bA(){return Zi=Zi||document.head.querySelector(`base`),Zi?Zi.getAttribute(`href`):null}function MA(e){return new URL(e,document.baseURI).pathname}var H0=[`alt`,`control`,`meta`,`shift`];var TA={"\b":`Backspace`,"	":`Tab`,"":`Delete`,"\x1B":`Escape`,Del:`Delete`,Esc:`Escape`,Left:`ArrowLeft`,Right:`ArrowRight`,Up:`ArrowUp`,Down:`ArrowDown`,Menu:`ContextMenu`,Scroll:`ScrollLock`,Win:`OS`};var _A={alt:e=>e.altKey,control:e=>e.ctrlKey,meta:e=>e.metaKey,shift:e=>e.shiftKey};var V0=(()=>{class e extends qi{constructor(n){super(n)}supports(n){return e.parseEventName(n)!=null}addEventListener(n,r,o,i){let s=e.parseEventName(r),a=e.eventCallback(s.fullKey,o,this.manager.getZone());return this.manager.getZone().runOutsideAngular(()=>Rt().onAndCancel(n,s.domEventName,a,i))}static parseEventName(n){let r=n.toLowerCase().split(`.`),o=r.shift();if(r.length===0||!(o===`keydown`||o===`keyup`))return null;let i=e._normalizeKey(r.pop()),s=``,a=r.indexOf(`code`);if(a>-1&&(r.splice(a,1),s=`code.`),H0.forEach(u=>{let c=r.indexOf(u);c>-1&&(r.splice(c,1),s+=u+`.`)}),s+=i,r.length!=0||i.length===0)return null;let l={};return l.domEventName=o,l.fullKey=s,l}static matchEventFullKeyCode(n,r){let o=TA[n.key]||n.key,i=``;return r.indexOf(`code.`)>-1&&(o=n.code,i=`code.`),o==null||!o?!1:(o=o.toLowerCase(),o===` `?o=`space`:o===`.`&&(o=`dot`),H0.forEach(s=>{if(s!==o){let a=_A[s];a(n)&&(i+=s+`.`)}}),i+=o,i===r)}static eventCallback(n,r,o){return i=>{e.matchEventFullKeyCode(i,n)&&o.runGuarded(()=>r(i))}}static _normalizeKey(n){return n===`esc`?`escape`:n}static ɵfac=function(r){return new(r||e)(S(Z))};static ɵprov=b({token:e,factory:e.ɵfac})}return e})();function AA(e,t,n){return P(this,null,function*(){return c0(v({rootComponent:e},NA(t,n)))})}function NA(e,t){return{platformRef:t?.platformRef,appProviders:[...LA,...e?.providers??[]],platformProviders:PA}}function RA(){Ll.makeCurrent()}function kA(){return new Je}function OA(){return af(document),document}var PA=[{provide:ri,useValue:O0},{provide:wa,useValue:RA,multi:!0},{provide:Z,useFactory:OA}];var LA=[{provide:Go,useValue:`root`},{provide:Je,useFactory:kA},{provide:Pl,useClass:Rl,multi:!0},{provide:Pl,useClass:V0,multi:!0},Ip,{provide:gr,useClass:Ep},{provide:Ep,useExisting:gr},Cp,{provide:fr,useExisting:Ip},[]];var an=class e{headers;normalizedNames=/* @__PURE__ */ new Map;lazyInit;lazyUpdate=null;constructor(t){t?typeof t==`string`?this.lazyInit=()=>{this.headers=/* @__PURE__ */ new Map,t.split(`
`).forEach(n=>{let r=n.indexOf(`:`);if(r>0){let o=n.slice(0,r),i=n.slice(r+1).trim();this.addHeaderEntry(o,i)}})}:typeof Headers<`u`&&t instanceof Headers?(this.headers=/* @__PURE__ */ new Map,t.forEach((n,r)=>{this.addHeaderEntry(r,n)})):this.lazyInit=()=>{this.headers=/* @__PURE__ */ new Map,Object.entries(t).forEach(([n,r])=>{this.setHeaderEntries(n,r)})}:this.headers=/* @__PURE__ */ new Map}has(t){return this.init(),this.headers.has(t.toLowerCase())}get(t){this.init();let n=this.headers.get(t.toLowerCase());return n&&n.length>0?n[0]:null}keys(){return this.init(),Array.from(this.normalizedNames.values())}getAll(t){return this.init(),this.headers.get(t.toLowerCase())||null}append(t,n){return this.clone({name:t,value:n,op:`a`})}set(t,n){return this.clone({name:t,value:n,op:`s`})}delete(t,n){return this.clone({name:t,value:n,op:`d`})}maybeSetNormalizedName(t,n){this.normalizedNames.has(n)||this.normalizedNames.set(n,t)}init(){this.lazyInit&&(this.lazyInit instanceof e?this.copyFrom(this.lazyInit):this.lazyInit(),this.lazyInit=null,this.lazyUpdate&&(this.lazyUpdate.forEach(t=>this.applyUpdate(t)),this.lazyUpdate=null))}copyFrom(t){t.init();for(let[n,r]of t.headers.entries())this.headers.set(n,r),this.normalizedNames.set(n,t.normalizedNames.get(n))}clone(t){let n=new e;return n.lazyInit=this.lazyInit&&this.lazyInit instanceof e?this.lazyInit:this,n.lazyUpdate=(this.lazyUpdate||[]).concat([t]),n}applyUpdate(t){let n=t.name.toLowerCase();switch(t.op){case`a`:case`s`:let r=t.value;if(typeof r==`string`&&(r=[r]),r.length===0)return;this.maybeSetNormalizedName(t.name,n);let o=t.op===`a`?(this.headers.get(n)||[]).slice():[];o.push(...r),this.headers.set(n,o);break;case`d`:let i=t.value;if(i===void 0)this.headers.delete(n),this.normalizedNames.delete(n);else{let s=Array.isArray(i)?i:[i],a=this.headers.get(n);if(!a)return;a=a.filter(l=>s.indexOf(l)===-1),a.length===0?(this.headers.delete(n),this.normalizedNames.delete(n)):this.headers.set(n,a)}}}addHeaderEntry(t,n){let r=t.toLowerCase();this.maybeSetNormalizedName(t,r),this.headers.has(r)?this.headers.get(r).push(n):this.headers.set(r,[n])}setHeaderEntries(t,n){let r=(Array.isArray(n)?n:[n]).map(i=>i.toString()),o=t.toLowerCase();this.headers.set(o,r),this.maybeSetNormalizedName(t,o)}forEach(t){this.init(),Array.from(this.normalizedNames.keys()).forEach(n=>t(this.normalizedNames.get(n),this.headers.get(n)))}};var Tp=class{defaultValue;constructor(t){this.defaultValue=t}};var jl=class{map=/* @__PURE__ */ new Map;set(t,n){return this.map.set(t,n),this}get(t){return this.map.has(t)||this.map.set(t,t.defaultValue()),this.map.get(t)}delete(t){return this.map.delete(t),this}has(t){return this.map.has(t)}keys(){return this.map.keys()}};var Bl=class{encodeKey(t){return $0(t)}encodeValue(t){return $0(t)}decodeKey(t){return decodeURIComponent(t)}decodeValue(t){return decodeURIComponent(t)}};function FA(e,t){let n=/* @__PURE__ */ new Map;return e.length>0&&e.replace(/^\?/,``).split(`&`).forEach(o=>{let i=o.indexOf(`=`),[s,a]=i==-1?[t.decodeKey(o),``]:[t.decodeKey(o.slice(0,i)),t.decodeValue(o.slice(i+1))],l=n.get(s)||[];l.push(a),n.set(s,l)}),n}var jA=/[&+#]/g;function $0(e){return encodeURI(e).replace(jA,encodeURIComponent)}function Fl(e){return`${e}`}var sn=class e{map;encoder;updates=null;cloneFrom=null;constructor(t={}){if(this.encoder=t.encoder||new Bl,t.fromString){if(t.fromObject)throw new m(2805,!1);this.map=FA(t.fromString,this.encoder)}else t.fromObject?(this.map=/* @__PURE__ */ new Map,Object.keys(t.fromObject).forEach(n=>{let r=t.fromObject[n],o=Array.isArray(r)?r.map(Fl):[Fl(r)];o.length>0&&this.map.set(n,o)})):this.map=null}has(t){return this.init(),this.map.has(t)}get(t){this.init();let n=this.map.get(t);return n?n[0]:null}getAll(t){return this.init(),this.map.get(t)||null}keys(){return this.init(),Array.from(this.map.keys())}append(t,n){return this.clone({param:t,value:n,op:`a`})}appendAll(t){let n=[];return Object.keys(t).forEach(r=>{let o=t[r];Array.isArray(o)?o.forEach(i=>{n.push({param:r,value:i,op:`a`})}):n.push({param:r,value:o,op:`a`})}),this.clone(n)}set(t,n){return this.clone({param:t,value:n,op:`s`})}delete(t,n){return this.clone({param:t,value:n,op:`d`})}toString(){return this.init(),this.keys().map(t=>{let n=this.encoder.encodeKey(t);return this.map.get(t).map(r=>n+`=`+this.encoder.encodeValue(r)).join(`&`)}).filter(t=>t!==``).join(`&`)}clone(t){let n=new e({encoder:this.encoder});return n.cloneFrom=this.cloneFrom||this,n.updates=(this.updates||[]).concat(t),n}init(){if(this.map===null&&(this.map=/* @__PURE__ */ new Map),this.cloneFrom!==null){this.cloneFrom.init();for(let[t,n]of this.cloneFrom.map.entries())this.map.set(t,n);this.updates.forEach(t=>{switch(t.op){case`a`:case`s`:let n=t.op===`a`?(this.map.get(t.param)||[]).slice():[];n.push(Fl(t.value)),this.map.set(t.param,n);break;case`d`:if(t.value!==void 0){let r=(this.map.get(t.param)||[]).slice(),o=r.indexOf(Fl(t.value));o!==-1&&r.splice(o,1),r.length>0?this.map.set(t.param,r):this.map.delete(t.param)}else{this.map.delete(t.param);break}}}),this.cloneFrom=this.updates=null}}};function BA(e){switch(e){case`DELETE`:case`GET`:case`HEAD`:case`OPTIONS`:case`JSONP`:return!1;default:return!0}}function z0(e){return typeof ArrayBuffer<`u`&&e instanceof ArrayBuffer}function q0(e){return typeof Blob<`u`&&e instanceof Blob}function G0(e){return typeof FormData<`u`&&e instanceof FormData}function UA(e){return typeof URLSearchParams<`u`&&e instanceof URLSearchParams}var bp=`Content-Type`;var W0=`Accept`;var K0=`text/plain`;var Q0=`application/json`;var HA=`${Q0}, ${K0}, */*`;var uo=class e{url;body=null;headers;context;reportProgress=!1;reportUploadProgress=!1;reportDownloadProgress=!1;withCredentials=!1;credentials;keepalive=!1;cache;priority;mode;redirect;referrer;integrity;referrerPolicy;responseType=`json`;method;params;urlWithParams;transferCache;timeout;constructor(t,n,r,o){this.url=n,this.method=t.toUpperCase();let i;if(BA(this.method)||o?(this.body=r!==void 0?r:null,i=o):i=r,i){if(this.reportProgress=!!i.reportProgress,this.reportUploadProgress=!!i.reportUploadProgress,this.reportDownloadProgress=!!i.reportDownloadProgress,this.withCredentials=!!i.withCredentials,this.keepalive=!!i.keepalive,i.responseType&&(this.responseType=i.responseType),i.headers&&(this.headers=i.headers),i.context&&(this.context=i.context),i.params&&(this.params=i.params),i.priority&&(this.priority=i.priority),i.cache&&(this.cache=i.cache),i.credentials&&(this.credentials=i.credentials),typeof i.timeout==`number`){if(i.timeout<1||!Number.isInteger(i.timeout))throw new m(2822,``);this.timeout=i.timeout}i.mode&&(this.mode=i.mode),i.redirect&&(this.redirect=i.redirect),i.integrity&&(this.integrity=i.integrity),i.referrer!==void 0&&(this.referrer=i.referrer),i.referrerPolicy&&(this.referrerPolicy=i.referrerPolicy),this.transferCache=i.transferCache}if(this.headers??=new an,this.context??=new jl,!this.params)this.params=new sn,this.urlWithParams=n;else{let s=this.params.toString();if(s.length===0)this.urlWithParams=n;else{let a=n,l=``,u=n.indexOf(`#`);u!==-1&&(l=n.substring(u),a=n.substring(0,u));let c=a.indexOf(`?`),d=c===-1?`?`:c<a.length-1?`&`:``;this.urlWithParams=a+d+s+l}}}serializeBody(){return this.body===null?null:typeof this.body==`string`||z0(this.body)||q0(this.body)||G0(this.body)||UA(this.body)?this.body:this.body instanceof sn?this.body.toString():typeof this.body==`object`||typeof this.body==`boolean`||Array.isArray(this.body)?JSON.stringify(this.body):this.body.toString()}detectContentTypeHeader(){return this.body===null||G0(this.body)?null:q0(this.body)?this.body.type||null:z0(this.body)?null:typeof this.body==`string`?K0:this.body instanceof sn?`application/x-www-form-urlencoded;charset=UTF-8`:typeof this.body==`object`||typeof this.body==`number`||typeof this.body==`boolean`?Q0:null}clone(t={}){let n=t.method||this.method,r=t.url||this.url,o=t.responseType||this.responseType,i=t.keepalive??this.keepalive,s=t.priority||this.priority,a=t.cache||this.cache,l=t.mode||this.mode,u=t.redirect||this.redirect,c=t.credentials||this.credentials,d=t.referrer??this.referrer,f=t.integrity||this.integrity,p=t.referrerPolicy||this.referrerPolicy,g=t.transferCache??this.transferCache,D=t.timeout??this.timeout,w=t.body!==void 0?t.body:this.body,M=t.withCredentials??this.withCredentials,R=t.reportProgress??this.reportProgress,pe=t.reportUploadProgress??this.reportUploadProgress,Bt=t.reportDownloadProgress??this.reportDownloadProgress,ut=t.headers||this.headers,Ut=t.params||this.params,bo=t.context??this.context;return t.setHeaders!==void 0&&(ut=Object.keys(t.setHeaders).reduce((Sr,cn)=>Sr.set(cn,t.setHeaders[cn]),ut)),t.setParams&&(Ut=Object.keys(t.setParams).reduce((Sr,cn)=>Sr.set(cn,t.setParams[cn]),Ut)),new e(n,r,w,{params:Ut,headers:ut,context:bo,reportProgress:R,reportUploadProgress:pe,reportDownloadProgress:Bt,responseType:o,withCredentials:M,transferCache:g,keepalive:i,cache:a,priority:s,timeout:D,mode:l,redirect:u,credentials:c,referrer:d,integrity:f,referrerPolicy:p})}};var yr=(function(e){return e[e.Sent=0]=`Sent`,e[e.UploadProgress=1]=`UploadProgress`,e[e.ResponseHeader=2]=`ResponseHeader`,e[e.DownloadProgress=3]=`DownloadProgress`,e[e.Response=4]=`Response`,e[e.User=5]=`User`,e})(yr||{});var co=class{headers;status;statusText;url;ok;type;redirected;responseType;constructor(t,n=200,r=`OK`){this.headers=t.headers||new an,this.status=t.status!==void 0?t.status:n,this.statusText=t.statusText||r,this.url=t.url||null,this.redirected=t.redirected,this.responseType=t.responseType,this.ok=this.status>=200&&this.status<300}};var Ul=class e extends co{constructor(t={}){super(t)}type=yr.ResponseHeader;clone(t={}){return new e({headers:t.headers||this.headers,status:t.status!==void 0?t.status:this.status,statusText:t.statusText||this.statusText,url:t.url||this.url||void 0})}};var Yi=class e extends co{body;constructor(t={}){super(t),this.body=t.body!==void 0?t.body:null}type=yr.Response;clone(t={}){return new e({body:t.body!==void 0?t.body:this.body,headers:t.headers||this.headers,status:t.status!==void 0?t.status:this.status,statusText:t.statusText||this.statusText,url:t.url||this.url||void 0,redirected:t.redirected??this.redirected,responseType:t.responseType??this.responseType})}};var vr=class extends co{name=`HttpErrorResponse`;message;error;ok=!1;constructor(t){super(t,0,`Unknown Error`),this.status>=200&&this.status<300?this.message=`Http failure during parsing for ${t.url||`(unknown url)`}`:this.message=`Http failure response for ${t.url||`(unknown url)`}: ${t.status} ${t.statusText}`,this.error=t.error||null}};var VA=200;var $A=/^\)\]\}',?\n/;var X0=new y(``,{factory:()=>null});var Hl=(()=>{class e{fetchImpl=h(_p,{optional:!0})?.fetch??((...n)=>globalThis.fetch(...n));ngZone=h(W);destroyRef=h(De);maxResponseSize=h(X0);handle(n){return new N(r=>{let o=new AbortController,i=!1,s={next:l=>{l.type===yr.Response&&(i=!0),r.next(l)},error:l=>{i=!0,r.error(l)},complete:()=>{i=!0,r.complete()}};this.doRequest(n,o.signal,s).then(Ap,l=>s.error(new vr({error:l})));let a;return n.timeout&&(a=this.ngZone.runOutsideAngular(()=>setTimeout(()=>{o.signal.aborted||o.abort(new DOMException(`signal timed out`,`TimeoutError`))},n.timeout))),()=>{a!==void 0&&clearTimeout(a),!i&&!o.signal.aborted&&o.abort()}})}doRequest(n,r,o){return P(this,null,function*(){let i=this.createRequestInit(n),s;try{let w=this.ngZone.runOutsideAngular(()=>this.fetchImpl(n.urlWithParams,v({signal:r},i)));zA(w),o.next({type:yr.Sent}),s=yield w}catch(w){o.error(new vr({error:w,status:w.status??0,statusText:w.statusText,url:n.urlWithParams,headers:w.headers}));return}let a=new an(s.headers),l=s.statusText,u=s.url||n.urlWithParams,c=s.status,d=null,f=n.reportProgress||n.reportDownloadProgress;if(f&&o.next(new Ul({headers:a,status:c,statusText:l,url:u})),s.body){let w=s.headers.get(bp)??``,M=s.headers.get(`content-length`),R=M!==null?Number(M):NaN;this.maxResponseSize!==null&&Number.isFinite(R)&&R>this.maxResponseSize&&(yield s.body.cancel(),Z0(this.maxResponseSize));let pe=[],Bt=s.body.getReader(),ut=0,Ut,bo,Sr=typeof Zone<`u`&&Zone.current,cn=!1;if(yield this.ngZone.runOutsideAngular(()=>P(this,null,function*(){for(;;){if(this.destroyRef.destroyed){yield Bt.cancel(),cn=!0;break}let{done:zu,value:qu}=yield Bt.read();if(zu)break;if(pe.push(qu),ut+=qu.length,this.maxResponseSize!==null&&ut>this.maxResponseSize&&(yield Bt.cancel(),Z0(this.maxResponseSize)),f){bo=n.responseType===`text`?(bo??``)+(Ut??=Y0(w)).decode(qu,{stream:!0}):void 0;let Bm=()=>o.next({type:yr.DownloadProgress,total:Number.isFinite(R)?R:void 0,loaded:ut,partialText:bo});Sr?Sr.run(Bm):Bm()}}})),cn){o.complete();return}let cE=this.concatChunks(pe,ut);try{d=this.parseBody(n,cE,w,c)}catch(zu){o.error(new vr({error:zu,headers:new an(s.headers),status:s.status,statusText:s.statusText,url:s.url||n.urlWithParams}));return}}c===0&&(c=d?VA:0);let p=c>=200&&c<300,g=s.redirected,D=s.type;p?(o.next(new Yi({body:d,headers:a,status:c,statusText:l,url:u,redirected:g,responseType:D})),o.complete()):o.error(new vr({error:d,headers:a,status:c,statusText:l,url:u,redirected:g,responseType:D}))})}parseBody(n,r,o,i){switch(n.responseType){case`json`:let s=new TextDecoder().decode(r).replace($A,``);if(s===``)return null;try{return JSON.parse(s)}catch(a){if(i<200||i>=300)return s;throw a}case`text`:return Y0(o).decode(r);case`blob`:return new Blob([r],{type:o});case`arraybuffer`:return r.buffer}}createRequestInit(n){if(n.reportUploadProgress)throw new m(2824,!1);let r={},o;if(o=n.credentials,n.withCredentials&&(o=`include`),n.headers.forEach((i,s)=>r[i]=s.join(`,`)),n.headers.has(W0)||(r[W0]=HA),!n.headers.has(bp)){let i=n.detectContentTypeHeader();i!==null&&(r[bp]=i)}return{body:n.serializeBody(),method:n.method,headers:r,credentials:o,keepalive:n.keepalive,cache:n.cache,priority:n.priority,mode:n.mode,redirect:n.redirect,referrer:n.referrer,integrity:n.integrity,referrerPolicy:n.referrerPolicy}}concatChunks(n,r){let o=new Uint8Array(r),i=0;for(let s of n)o.set(s,i),i+=s.length;return o}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();var _p=class{};function Ap(){}function zA(e){e.then(Ap,Ap)}function Z0(e){throw new m(-2825,!1)}var qA=/charset=\s*["']?([^;"'\s]+)["']?/i;function Y0(e){let t=e.match(qA);if(t!==null)try{return new TextDecoder(t[1])}catch(n){}return new TextDecoder}var GA=new y(``,{factory:()=>!0});var WA=`XSRF-TOKEN`;var ZA=new y(``,{factory:()=>WA});var YA=`X-XSRF-TOKEN`;var KA=new y(``,{factory:()=>YA});var QA=(()=>{class e{cookieName=h(ZA);doc=h(Z);lastCookieString=``;lastToken=null;parseCount=0;getToken(){let n=this.doc.cookie||``;return n!==this.lastCookieString&&(this.parseCount++,this.lastToken=zi(n,this.cookieName),this.lastCookieString=n),this.lastToken}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();var J0=(()=>{class e{static ɵfac=function(r){return new(r||e)};static ɵprov=b({token:e,factory:function(r){let o=null;return r?o=new(r||e):o=S(QA),o},providedIn:`root`})}return e})();function eC(e,t){if(!h(GA)||e.method===`GET`||e.method===`HEAD`)return t(e);try{let o=h(rn).href,{origin:i}=new URL(o),{origin:s}=new URL(e.url,i);if(i!==s)return t(e)}catch(o){return t(e)}let n=h(J0).getToken(),r=h(KA);return n!=null&&!e.headers.has(r)&&(e=e.clone({headers:e.headers.set(r,n)})),t(e)}function XA(e,t){return t(e)}function JA(e,t,n){return(r,o)=>de(n,()=>t(r,i=>e(i,o)))}var Np=new y(``,{factory:()=>[eC]});var tC=new y(``);var nC=new y(``,{factory:()=>!0});var Rp=(()=>{class e{static ɵfac=function(r){return new(r||e)};static ɵprov=b({token:e,factory:function(r){let o=null;return r?o=new(r||e):o=S(Hl),o},providedIn:`root`})}return e})();var Vl=(()=>{class e{backend;injector;chain=null;pendingTasks=h(ai);contributeToStability=h(nC);constructor(n,r){this.backend=n,this.injector=r}handle(n){if(this.chain===null){let o=this.injector.get($l,null,{skipSelf:!0}),i=o!==null&&this.backend===o,s=this.injector.get(tC,[],i?{self:!0}:void 0),a=Array.from(/* @__PURE__ */ new Set([...this.injector.get(Np),...s]));this.chain=a.reduceRight((l,u)=>JA(l,u,this.injector),XA)}let r=this.chain;if(this.contributeToStability){let o=this.pendingTasks.add();try{return Y(()=>r(n,i=>this.backend.handle(i))).pipe(Nr(o))}catch(i){throw o(),i}}else return Y(()=>r(n,o=>this.backend.handle(o)))}static ɵfac=function(r){return new(r||e)(S(Rp),S(te))};static ɵprov=b({token:e,factory:e.ɵfac,providedIn:`root`})}return e})();var $l=(()=>{class e{static ɵfac=function(r){return new(r||e)};static ɵprov=b({token:e,factory:function(r){let o=null;return r?o=new(r||e):o=S(Vl),o},providedIn:`root`})}return e})();function Mp(e,t){return v({body:t},e)}var zl=(()=>{class e{handler;constructor(n){this.handler=n}request(n,r,o={}){let i;if(n instanceof uo)i=n;else{let l;o.headers instanceof an?l=o.headers:l=new an(o.headers);let u;o.params&&(o.params instanceof sn?u=o.params:u=new sn({fromObject:o.params})),i=new uo(n,r,o.body!==void 0?o.body:null,{headers:l,context:o.context,params:u,reportProgress:o.reportProgress,reportUploadProgress:o.reportUploadProgress,reportDownloadProgress:o.reportDownloadProgress,responseType:o.responseType||`json`,withCredentials:o.withCredentials,transferCache:o.transferCache,keepalive:o.keepalive,priority:o.priority,cache:o.cache,mode:o.mode,redirect:o.redirect,credentials:o.credentials,referrer:o.referrer,referrerPolicy:o.referrerPolicy,integrity:o.integrity,timeout:o.timeout})}let s=A(i).pipe(Hn(l=>this.handler.handle(l)));if(n instanceof uo||o.observe===`events`)return s;let a=s.pipe(Ge(l=>l instanceof Yi));switch(o.observe||`body`){case`body`:switch(i.responseType){case`arraybuffer`:return a.pipe(G(l=>{if(l.body!==null&&!(l.body instanceof ArrayBuffer))throw new m(2806,!1);return l.body}));case`blob`:return a.pipe(G(l=>{if(l.body!==null&&!(l.body instanceof Blob))throw new m(2807,!1);return l.body}));case`text`:return a.pipe(G(l=>{if(l.body!==null&&typeof l.body!=`string`)throw new m(2808,!1);return l.body}));default:return a.pipe(G(l=>l.body))}case`response`:return a;default:throw new m(2809,!1)}}delete(n,r={}){return this.request(`DELETE`,n,r)}get(n,r={}){return this.request(`GET`,n,r)}head(n,r={}){return this.request(`HEAD`,n,r)}jsonp(n,r){return this.request(`JSONP`,n,{params:new sn().append(r,`JSONP_CALLBACK`),observe:`body`,responseType:`json`})}options(n,r={}){return this.request(`OPTIONS`,n,r)}patch(n,r,o={}){return this.request(`PATCH`,n,Mp(o,r))}post(n,r,o={}){return this.request(`POST`,n,Mp(o,r))}put(n,r,o={}){return this.request(`PUT`,n,Mp(o,r))}static ɵfac=function(r){return new(r||e)(S($l))};static ɵprov=b({token:e,factory:e.ɵfac,providedIn:`root`})}return e})();var kp=(function(e){return e[e.Interceptors=0]=`Interceptors`,e[e.LegacyInterceptors=1]=`LegacyInterceptors`,e[e.CustomXsrfConfiguration=2]=`CustomXsrfConfiguration`,e[e.NoXsrfProtection=3]=`NoXsrfProtection`,e[e.JsonpSupport=4]=`JsonpSupport`,e[e.RequestsMadeViaParent=5]=`RequestsMadeViaParent`,e[e.Fetch=6]=`Fetch`,e[e.Xhr=7]=`Xhr`,e})(kp||{});function eN(e,t){return{ɵkind:e,ɵproviders:t}}function tN(...e){let t=[zl,Hl,Vl,{provide:$l,useExisting:Vl},{provide:Rp,useFactory:()=>h(Hl)},{provide:Np,useValue:eC,multi:!0}];for(let n of e)t.push(...n.ɵproviders);return nt(t)}function nN(e){return eN(kp.Interceptors,e.map(t=>({provide:Np,useValue:t,multi:!0})))}var W$=(()=>{class e{_doc=h(Z);_dom=Rt();addTag(n,r=!1){return n?this._getOrCreateElement(n,r):null}addTags(n,r=!1){return n.filter(o=>!!o).map(o=>this._getOrCreateElement(o,r))}getTag(n){if(!n)return null;let r=this._doc.querySelector(rC(n));return aC(r)?r:null}getTags(n){if(!n)return[];let r=this._doc.querySelectorAll(rC(n));return r?Array.from(r).filter(o=>aC(o)):[]}updateTag(n,r){iC(n),r??=sC(n);let o=this.getTag(r);return o?(oC(n,o),o):this._getOrCreateElement(n,!0)}removeTag(n){this.removeTagElement(this.getTag(n))}removeTagElement(n){n&&this._dom.remove(n)}_getOrCreateElement(n,r=!1){if(iC(n),!r){let s=sC(n),a=this.getTags(s).filter(l=>oN(n,l))[0];if(a!==void 0)return a}let o=this._dom.createElement(`meta`);return oC(n,o),this._doc.getElementsByTagName(`head`)[0].appendChild(o),o}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();function rC(e){return`meta[${e}]`}function oC(e,t){Object.keys(e).forEach(n=>t.setAttribute(Op(n),e[n]))}function iC(e){for(let t of Object.keys(e))if(Op(t).toLowerCase().startsWith(`on`))throw new m(5203,!1)}function sC(e){let t=e.name?`name`:`property`;return`${t}=${rN(String(e[t]))}`}function rN(e){return`"${e.replace(/\\/g,`\\\\`).replace(/"/g,`\\"`)}"`}function oN(e,t){return Object.keys(e).every(n=>t.getAttribute(Op(n))===e[n])}function Op(e){return Object.hasOwn(lC,e)?lC[e]:e}function aC(e){return e?.nodeName.toLowerCase()===`meta`}var lC={httpEquiv:`http-equiv`};var uC=(()=>{class e{_doc;constructor(n){this._doc=n}getTitle(){return this._doc.title}setTitle(n){this._doc.title=n||``}static ɵfac=function(r){return new(r||e)(S(Z))};static ɵprov=b({token:e,factory:e.ɵfac,providedIn:`root`})}return e})();var Pp=(()=>{class e{static ɵfac=function(r){return new(r||e)};static ɵprov=b({token:e,factory:function(r){let o=null;return r?o=new(r||e):o=S(iN),o},providedIn:`root`})}return e})();var iN=(()=>{class e extends Pp{_doc=h(Z);sanitize(n,r){if(r==null)return null;switch(n){case K.NONE:return r;case K.HTML:return _t(r,`HTML`)?Re(r):nl(this._doc,String(r)).toString();case K.STYLE:return _t(r,`Style`)?Re(r):r;case K.SCRIPT:if(_t(r,`Script`))return Re(r);throw new m(5200,!1);case K.URL:return _t(r,`URL`)?Re(r):Ei(String(r));case K.RESOURCE_URL:if(_t(r,`ResourceURL`))return Re(r);throw new m(-5201,!1);default:throw new m(5202,!1)}}bypassSecurityTrustHtml(n){return ff(n)}bypassSecurityTrustStyle(n){return pf(n)}bypassSecurityTrustScript(n){return hf(n)}bypassSecurityTrustUrl(n){return gf(n)}bypassSecurityTrustResourceUrl(n){return mf(n)}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();var T=`primary`;var as=Symbol(`RouteTitle`);var Hp=class{params;constructor(t){this.params=t||{}}has(t){return Object.hasOwn(this.params,t)}get(t){if(this.has(t)){let n=this.params[t];return Array.isArray(n)?n[0]:n}return null}getAll(t){if(this.has(t)){let n=this.params[t];return Array.isArray(n)?n:[n]}return[]}get keys(){return Object.keys(this.params)}};function xr(e){return new Hp(e)}function Lp(e,t,n){for(let r=0;r<e.length;r++){let o=e[r],i=t[r];if(o[0]===`:`)n[o.substring(1)]=i;else if(o!==i.path)return!1}return!0}function vC(e,t,n){let r=n.path.split(`/`),o=r.indexOf(`**`);if(o===-1){if(r.length>e.length||n.pathMatch===`full`&&(t.hasChildren()||r.length<e.length))return null;let l={},u=e.slice(0,r.length);return Lp(r,u,l)?{consumed:u,posParams:l}:null}if(o!==r.lastIndexOf(`**`))return null;let i=r.slice(0,o),s=r.slice(o+1);if(i.length+s.length>e.length||n.pathMatch===`full`&&t.hasChildren()&&n.path!==`**`)return null;let a={};return!Lp(i,e.slice(0,i.length),a)||!Lp(s,e.slice(e.length-s.length),a)?null:{consumed:e,posParams:a}}function Kl(e){return new Promise((t,n)=>{e.pipe(Vt()).subscribe({next:r=>t(r),error:r=>n(r)})})}function aN(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;++n)if(!Lt(e[n],t[n]))return!1;return!0}function Lt(e,t){let n=e?Vp(e):void 0,r=t?Vp(t):void 0;if(!n||!r||n.length!=r.length)return!1;let o;for(let i=0;i<n.length;i++)if(o=n[i],!yC(e[o],t[o]))return!1;return!0}function Vp(e){return[...Object.keys(e),...Object.getOwnPropertySymbols(e)]}function yC(e,t){if(Array.isArray(e)&&Array.isArray(t)){if(e.length!==t.length)return!1;let n=[...e].sort(),r=[...t].sort();return n.every((o,i)=>r[i]===o)}else return e===t}function lN(e){return e.length>0?e[e.length-1]:null}function ls(e){return ks(e)?e:so(e)?ie(Promise.resolve(e)):A(e)}function wC(e){return ks(e)?Kl(e):Promise.resolve(e)}var uN={exact:DC,subset:CC};var xC={exact:cN,subset:dN,ignored:()=>!0};var nh={paths:`exact`,fragment:`ignored`,matrixParams:`ignored`,queryParams:`exact`};var vo={paths:`subset`,fragment:`ignored`,matrixParams:`ignored`,queryParams:`subset`};function rh(e,t,n){let r=e instanceof Le?e:t.parseUrl(e);return Nt(()=>Ql(t.lastSuccessfulNavigation()?.finalUrl??new Le,r,n))}function Ql(e,t,n){let r=v(v({},vo),n||{});return uN[r.paths](e.root,t.root,r.matrixParams)&&xC[r.queryParams](e.queryParams,t.queryParams)&&!(r.fragment===`exact`&&e.fragment!==t.fragment)}function cN(e,t){return Lt(e,t)}function DC(e,t,n){if(!wr(e.segments,t.segments)||!Wl(e.segments,t.segments,n)||e.numberOfChildren!==t.numberOfChildren)return!1;for(let r in t.children)if(!e.children[r]||!DC(e.children[r],t.children[r],n))return!1;return!0}function dN(e,t){return Object.keys(t).length<=Object.keys(e).length&&Object.keys(t).every(n=>yC(e[n],t[n]))}function CC(e,t,n){return EC(e,t,t.segments,n)}function EC(e,t,n,r){if(e.segments.length>n.length){let o=e.segments.slice(0,n.length);return!(!wr(o,n)||t.hasChildren()||!Wl(o,n,r))}else if(e.segments.length===n.length){if(!wr(e.segments,n)||!Wl(e.segments,n,r))return!1;for(let o in t.children)if(!e.children[o]||!CC(e.children[o],t.children[o],r))return!1;return!0}else{let o=n.slice(0,e.segments.length),i=n.slice(e.segments.length);return!wr(e.segments,o)||!Wl(e.segments,o,r)||!e.children[T]?!1:EC(e.children[T],t,i,r)}}function Wl(e,t,n){return t.every((r,o)=>xC[n](e[o].parameters,r.parameters))}var Le=class{root;queryParams;fragment;_queryParamMap;constructor(t=new F([],{}),n={},r=null){this.root=t,this.queryParams=n,this.fragment=r}get queryParamMap(){return this._queryParamMap??=xr(this.queryParams),this._queryParamMap}toString(){return gN.serialize(this)}};var F=class{segments;children;parent=null;constructor(t,n){this.segments=t,this.children=n,Object.values(n).forEach(r=>r.parent=this)}hasChildren(){return this.numberOfChildren>0}get numberOfChildren(){return Object.keys(this.children).length}toString(){return Zl(this)}};var Rn=class{path;parameters;_parameterMap;constructor(t,n){this.path=t,this.parameters=n}get parameterMap(){return this._parameterMap??=xr(this.parameters),this._parameterMap}toString(){return IC(this)}};function fN(e,t){return wr(e,t)&&e.every((n,r)=>Lt(n.parameters,t[r].parameters))}function wr(e,t){return e.length!==t.length?!1:e.every((n,r)=>n.path===t[r].path)}function pN(e,t){let n=[];return Object.entries(e.children).forEach(([r,o])=>{r===T&&(n=n.concat(t(o,r)))}),Object.entries(e.children).forEach(([r,o])=>{r!==T&&(n=n.concat(t(o,r)))}),n}var Er=(()=>{class e{static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:()=>new kn})}return e})();var kn=class{parse(t){let n=new zp(t);return new Le(n.parseRootSegment(),n.parseQueryParams(),n.parseFragment())}serialize(t){let n=`/${fo(t.root,!0)}`;hN(n)&&(n=`/`);let r=wN(t.queryParams),o=typeof t.fragment==`string`?`#${vN(t.fragment)}`:``;return`${n}${r}${o}`}};var cC=`http://fake`;function hN(e){try{let t=new URL(e,cC);return t.origin!==cC||t.pathname.startsWith(`//`)}catch(t){return!0}}var gN=new kn;function Zl(e){return e.segments.map(t=>IC(t)).join(`/`)}function fo(e,t){if(!e.hasChildren())return Zl(e);if(t){let n=e.children[T]?fo(e.children[T],!1):``,r=[];return Object.entries(e.children).forEach(([o,i])=>{o!==T&&r.push(`${o}:${fo(i,!1)}`)}),r.length>0?`${n}(${r.join(`//`)})`:n}else{if(Object.keys(e.children).length===1&&e.children[T]!=null)return`${Zl(e)}/${fo(e.children[T],!1)}`;let n=pN(e,(r,o)=>o===T?[mN(fo(e.children[T],!1))]:[`${o}:${fo(r,!1)}`]);return`${Zl(e)}/(${n.join(`//`)})`}}function mN(e){return e.replace(bC,t=>t.replace(/:/g,`%3A`))}function SC(e){return encodeURIComponent(e).replace(/%40/g,`@`).replace(/%3A/gi,`:`).replace(/%24/g,`$`).replace(/%2C/gi,`,`)}function ql(e){return SC(e).replace(/%3B/gi,`;`)}function vN(e){return encodeURI(e)}function $p(e){return SC(e).replace(/\(/g,`%28`).replace(/\)/g,`%29`).replace(/%26/gi,`&`)}function Yl(e){return decodeURIComponent(e)}function dC(e){return Yl(e.replace(/\+/g,`%20`))}function IC(e){return`${$p(e.path)}${yN(e.parameters)}`}function yN(e){return Object.entries(e).map(([t,n])=>`;${$p(t)}=${$p(n)}`).join(``)}function wN(e){let t=Object.entries(e).map(([n,r])=>Array.isArray(r)?r.map(o=>`${ql(n)}=${ql(o)}`).join(`&`):`${ql(n)}=${ql(r)}`).filter(n=>n);return t.length?`?${t.join(`&`)}`:``}var Fp=1073741824;function Xl(e,t,n){Number(t)>=32&&!Object.hasOwn(e,Fp)&&(e[Fp]=n,delete e[Fp]),e[t]=n}var bC=/^[^\/()?;#]+/;function jp(e){let t=e.match(bC);return t?t[0]:``}var xN=/^[^\/()?;=#]+/;function DN(e){let t=e.match(xN);return t?t[0]:``}var CN=/^[^=?&#]+/;function EN(e){let t=e.match(CN);return t?t[0]:``}var SN=/^[^&#]+/;function IN(e){let t=e.match(SN);return t?t[0]:``}var zp=class{url;remaining;constructor(t){this.url=t,this.remaining=t}parseRootSegment(){for(;this.consumeOptional(`/`););return this.remaining===``||this.peekStartsWith(`?`)||this.peekStartsWith(`#`)?new F([],{}):new F([],this.parseChildren())}parseQueryParams(){let t={};if(this.consumeOptional(`?`))do this.parseQueryParam(t);while(this.consumeOptional(`&`));return t}parseFragment(){return this.consumeOptional(`#`)?decodeURIComponent(this.remaining):null}parseChildren(t=0){if(t>50)throw new m(4010,!1);if(this.remaining===``)return{};this.consumeOptional(`/`);let n=[];for(this.peekStartsWith(`(`)||n.push(this.parseSegment());this.peekStartsWith(`/`)&&!this.peekStartsWith(`//`)&&!this.peekStartsWith(`/(`);)this.capture(`/`),n.push(this.parseSegment());let r={};this.peekStartsWith(`/(`)&&(this.capture(`/`),r=this.parseParens(!0,t));let o={};return this.peekStartsWith(`(`)&&(o=this.parseParens(!1,t)),(n.length>0||Object.keys(r).length>0)&&(o[T]=new F(n,r)),o}parseSegment(){let t=jp(this.remaining);if(t===``&&this.peekStartsWith(`;`))throw new m(4009,!1);return this.capture(t),new Rn(Yl(t),this.parseMatrixParams())}parseMatrixParams(){let t={};for(;this.consumeOptional(`;`);)this.parseParam(t);return t}parseParam(t){let n=DN(this.remaining);if(!n)return;this.capture(n);let r=``;if(this.consumeOptional(`=`)){let o=jp(this.remaining);o&&(r=o,this.capture(r))}Xl(t,Yl(n),Yl(r))}parseQueryParam(t){let n=EN(this.remaining);if(!n)return;this.capture(n);let r=``;if(this.consumeOptional(`=`)){let s=IN(this.remaining);s&&(r=s,this.capture(r))}let o=dC(n),i=dC(r);if(Object.hasOwn(t,o)){let s=t[o];Array.isArray(s)||(s=[s],t[o]=s),s.push(i)}else t[o]=i}parseParens(t,n){let r=Object.create(null);for(this.capture(`(`);!this.consumeOptional(`)`)&&this.remaining.length>0;){let o=jp(this.remaining),i=this.remaining[o.length];if(i!==`/`&&i!==`)`&&i!==`;`)throw new m(4010,!1);let s;o.indexOf(`:`)>-1?(s=o.slice(0,o.indexOf(`:`)),this.capture(s),this.capture(`:`)):t&&(s=T);let a=this.parseChildren(n+1),l=Object.keys(a).length===1&&a[T]?a[T]:new F([],a);Xl(r,s??T,l),this.consumeOptional(`//`)}return r}peekStartsWith(t){return this.remaining.startsWith(t)}consumeOptional(t){return this.peekStartsWith(t)?(this.remaining=this.remaining.substring(t.length),!0):!1}capture(t){if(!this.consumeOptional(t))throw new m(4011,!1)}};function MC(e){return e.segments.length>0?new F([],{[T]:e}):e}function TC(e){let t=Object.create(null);for(let[r,o]of Object.entries(e.children)){let i=TC(o);if(r===T&&i.segments.length===0&&i.hasChildren())for(let[s,a]of Object.entries(i.children))Xl(t,s,a);else(i.segments.length>0||i.hasChildren())&&Xl(t,r,i)}return bN(new F(e.segments,t))}function bN(e){if(e.numberOfChildren===1&&e.children[T]){let t=e.children[T];return new F(e.segments.concat(t.segments),t.children)}return e}function On(e){return e instanceof Le}function _C(e,t,n=null,r=null,o=new kn){return NC(AC(e),t,n,r,o)}function AC(e){let t;function n(i){let s={};for(let l of i.children){let u=n(l);s[l.outlet]=u}let a=new F(i.url,s);return i===e&&(t=a),a}let o=MC(n(e.root));return t??o}function NC(e,t,n,r,o){let i=e;for(;i.parent;)i=i.parent;if(t.length===0)return Bp(i,i,i,n,r,o);let s=MN(t);if(s.toRoot())return Bp(i,i,new F([],{}),n,r,o);let a=TN(s,i,e),l=a.processChildren?Qi(a.segmentGroup,a.index,s.commands):kC(a.segmentGroup,a.index,s.commands);return Bp(i,a.segmentGroup,l,n,r,o)}function Jl(e){return typeof e==`object`&&e!=null&&!e.outlets&&!e.segmentPath}function es(e){return typeof e==`object`&&e!=null&&e.outlets}function fC(e,t,n){e||=`ɵ`;let r=new Le;return r.queryParams={[e]:t},n.parse(n.serialize(r)).queryParams[e]}function Bp(e,t,n,r,o,i){let s={};for(let[u,c]of Object.entries(r??{}))c!=null&&(s[u]=Array.isArray(c)?c.map(d=>fC(u,d,i)):fC(u,c,i));let a;e===t?a=n:a=RC(e,t,n);return new Le(MC(TC(a)),s,o)}function RC(e,t,n){let r=Object.create(null);return Object.entries(e.children).forEach(([o,i])=>{i===t?r[o]=n:r[o]=RC(i,t,n)}),new F(e.segments,r)}var eu=class{isAbsolute;numberOfDoubleDots;commands;constructor(t,n,r){if(this.isAbsolute=t,this.numberOfDoubleDots=n,this.commands=r,t&&r.length>0&&Jl(r[0]))throw new m(4003,!1);let o=r.find(es);if(o&&o!==lN(r))throw new m(4004,!1)}toRoot(){return this.isAbsolute&&this.commands.length===1&&this.commands[0]==`/`}};function MN(e){if(typeof e[0]==`string`&&e.length===1&&e[0]===`/`)return new eu(!0,0,e);let t=0,n=!1,r=e.reduce((o,i,s)=>{if(typeof i==`object`&&i!=null){if(i.outlets){let a={};return Object.entries(i.outlets).forEach(([l,u])=>{a[l]=typeof u==`string`?u.split(`/`):u}),[...o,{outlets:a}]}if(i.segmentPath)return[...o,i.segmentPath]}return typeof i!=`string`?[...o,i]:s===0?(i.split(`/`).forEach((a,l)=>{l==0&&a===`.`||(l==0&&a===``?n=!0:a===`..`?t++:a!=``&&o.push(a))}),o):[...o,i]},[]);return new eu(n,t,r)}var ho=class{segmentGroup;processChildren;index;constructor(t,n,r){this.segmentGroup=t,this.processChildren=n,this.index=r}};function TN(e,t,n){if(e.isAbsolute)return new ho(t,!0,0);if(!n)return new ho(t,!1,NaN);if(n.parent===null)return new ho(n,!0,0);let r=Jl(e.commands[0])?0:1;return _N(n,n.segments.length-1+r,e.numberOfDoubleDots)}function _N(e,t,n){let r=e,o=t,i=n;for(;i>o;){if(i-=o,r=r.parent,!r)throw new m(4005,!1);o=r.segments.length}return new ho(r,!1,o-i)}function AN(e){return es(e[0])?e[0].outlets:{[T]:e}}function kC(e,t,n){if(e??=new F([],{}),e.segments.length===0&&e.hasChildren())return Qi(e,t,n);let r=NN(e,t,n),o=n.slice(r.commandIndex);if(r.match&&r.pathIndex<e.segments.length){let i=new F(e.segments.slice(0,r.pathIndex),{});return i.children[T]=new F(e.segments.slice(r.pathIndex),e.children),Qi(i,0,o)}else return r.match&&o.length===0?new F(e.segments,{}):r.match&&!e.hasChildren()?qp(e,t,n):r.match?Qi(e,0,o):qp(e,t,n)}function Qi(e,t,n){if(n.length===0)return new F(e.segments,{});{let r=AN(n),o=Object.create(null);if(Object.keys(r).some(i=>i!==T)&&e.children[T]&&e.numberOfChildren===1&&e.children[T].segments.length===0){let i=Qi(e.children[T],t,n);return new F(e.segments,i.children)}return Object.entries(r).forEach(([i,s])=>{typeof s==`string`&&(s=[s]),s!==null&&(o[i]=kC(e.children[i],t,s))}),Object.entries(e.children).forEach(([i,s])=>{r[i]===void 0&&(o[i]=s)}),new F(e.segments,o)}}function NN(e,t,n){let r=0,o=t,i={match:!1,pathIndex:0,commandIndex:0};for(;o<e.segments.length;){if(r>=n.length)return i;let s=e.segments[o],a=n[r];if(es(a))break;let l=`${a}`,u=r<n.length-1?n[r+1]:null;if(o>0&&l===void 0)break;if(l&&u&&typeof u==`object`&&u.outlets===void 0){if(!hC(l,u,s))return i;r+=2}else{if(!hC(l,{},s))return i;r++}o++}return{match:!0,pathIndex:o,commandIndex:r}}function qp(e,t,n){let r=e.segments.slice(0,t),o=0;for(;o<n.length;){let i=n[o];if(es(i))return new F(r,RN(i.outlets));if(o===0&&Jl(n[0])){let l=e.segments[t];r.push(new Rn(l.path,pC(n[0]))),o++;continue}let s=es(i)?i.outlets[T]:`${i}`,a=o<n.length-1?n[o+1]:null;s&&a&&Jl(a)?(r.push(new Rn(s,pC(a))),o+=2):(r.push(new Rn(s,{})),o++)}return new F(r,{})}function RN(e){let t={};return Object.entries(e).forEach(([n,r])=>{typeof r==`string`&&(r=[r]),r!==null&&(t[n]=qp(new F([],{}),0,r))}),t}function pC(e){let t={};return Object.entries(e).forEach(([n,r])=>t[n]=`${r}`),t}function hC(e,t,n){return e==n.path&&Lt(t,n.parameters)}var tu=class{rootInjector;outlet=null;route=null;children;attachRef=null;get injector(){return this.route?.snapshot._environmentInjector??this.rootInjector}constructor(t){this.rootInjector=t,this.children=new Dr(this.rootInjector)}resetChildren(){this.children=new Dr(this.rootInjector)}};var Dr=(()=>{class e{rootInjector;contexts=/* @__PURE__ */ new Map;constructor(n){this.rootInjector=n}onChildOutletCreated(n,r){let o=this.getOrCreateContext(n);o.outlet=r,this.contexts.set(n,o)}onChildOutletDestroyed(n){let r=this.getContext(n);r&&(r.outlet=null,r.attachRef=null)}onOutletDeactivated(){let n=this.contexts;return this.contexts=/* @__PURE__ */ new Map,n}onOutletReAttached(n){this.contexts=n}getOrCreateContext(n){let r=this.getContext(n);return r||(r=new tu(this.rootInjector),this.contexts.set(n,r)),r}getContext(n){return this.contexts.get(n)||null}static ɵfac=function(r){return new(r||e)(S(te))};static ɵprov=b({token:e,factory:e.ɵfac,providedIn:`root`})}return e})();var nu=class{_root;constructor(t){this._root=t}get root(){return this._root.value}parent(t){let n=this.pathFromRoot(t);return n.length>1?n[n.length-2]:null}children(t){let n=Gp(t,this._root);return n?n.children.map(r=>r.value):[]}firstChild(t){let n=Gp(t,this._root);return n&&n.children.length>0?n.children[0].value:null}siblings(t){let n=Wp(t,this._root);return n.length<2?[]:n[n.length-2].children.map(o=>o.value).filter(o=>o!==t)}pathFromRoot(t){return Wp(t,this._root).map(n=>n.value)}};function Gp(e,t){if(e===t.value)return t;for(let n of t.children){let r=Gp(e,n);if(r)return r}return null}function Wp(e,t){if(e===t.value)return[t];for(let n of t.children){let r=Wp(e,n);if(r.length)return r.unshift(t),r}return[]}var Pe=class{value;children;constructor(t,n){this.value=t,this.children=n}toString(){return`TreeNode(${this.value})`}};function po(e){let t={};return e&&e.children.forEach(n=>t[n.value.outlet]=n),t}var ts=class extends nu{snapshot;constructor(t,n){super(t),this.snapshot=n,ih(this,t)}toString(){return this.snapshot.toString()}};function OC(e,t){let n=kN(e,t),r=new ve([new Rn(``,{})]),o=new ve({}),i=new ve({}),l=new ln(r,o,new ve({}),new ve(``),i,T,e,n.root);return l.snapshot=n.root,new ts(new Pe(l,[]),n)}function kN(e,t){return new ns(``,new Pe(new yo([],{},{},``,{},T,e,null,{},t),[]))}var ln=class{urlSubject;paramsSubject;queryParamsSubject;fragmentSubject;dataSubject;outlet;component;snapshot;_futureSnapshot;_routerState;_paramMap;_queryParamMap;title;url;params;queryParams;fragment;data;resources;_localInjector;pending;paramsSignal;queryParamsSignal;paramMapSignal;queryParamMapSignal;fragmentSignal;dataSignal;constructor(t,n,r,o,i,s,a,l){this.urlSubject=t,this.paramsSubject=n,this.queryParamsSubject=r,this.fragmentSubject=o,this.dataSubject=i,this.outlet=s,this.component=a,this._futureSnapshot=l,this.title=this.dataSubject?.pipe(G(u=>u[as]))??A(void 0),this.url=t,this.params=n,this.queryParams=r,this.fragment=o,this.data=i}get routeConfig(){return this._futureSnapshot.routeConfig}get root(){return this._routerState.root}get parent(){return this._routerState.parent(this)}get firstChild(){return this._routerState.firstChild(this)}get children(){return this._routerState.children(this)}get pathFromRoot(){return this._routerState.pathFromRoot(this)}get paramMap(){return this._paramMap??=this.params.pipe(G(t=>xr(t))),this._paramMap}get queryParamMap(){return this._queryParamMap??=this.queryParams.pipe(G(t=>xr(t))),this._queryParamMap}toString(){return this.snapshot?this.snapshot.toString():`Future(${this._futureSnapshot})`}_setPending(t){this._futureSnapshot=t,this.pending?.set(!0)}};var ON=`always`;function oh(e,t,n){let r,{routeConfig:o}=e;return t!==null&&(n===`always`||o?.path===``||!t.component&&!t.routeConfig?.loadComponent)?r={params:Object.keys(e.params).length===0?t.params:Object.freeze(v(v({},t.params),e.params)),data:Object.freeze(v(v({},t.data),e.data)),resolve:v(v(v(v({},e.data),t.data),o?.data),e._resolvedData)}:r={params:Object.freeze(v({},e.params)),data:Object.freeze(v({},e.data)),resolve:v(v({},e.data),e._resolvedData??{})},o&&LC(o)&&(r.resolve[as]=o.title),r}var yo=class{url;params;queryParams;fragment;data;outlet;component;routeConfig;_resolve;_resolvedData;_routerState;_paramMap;_queryParamMap;_environmentInjector;resources;get title(){return this.data?.[as]}constructor(t,n,r,o,i,s,a,l,u,c){this.url=t,this.params=n,this.queryParams=r,this.fragment=o,this.data=i,this.outlet=s,this.component=a,this.routeConfig=l,this._resolve=u,this._environmentInjector=c}get root(){return this._routerState.root}get parent(){return this._routerState.parent(this)}get firstChild(){return this._routerState.firstChild(this)}get children(){return this._routerState.children(this)}get pathFromRoot(){return this._routerState.pathFromRoot(this)}get paramMap(){return this._paramMap??=xr(this.params),this._paramMap}get queryParamMap(){return this._queryParamMap??=xr(this.queryParams),this._queryParamMap}toString(){return`Route(url:'${this.url.map(r=>r.toString()).join(`/`)}', path:'${this.routeConfig?this.routeConfig.path:``}')`}};var ns=class extends nu{url;constructor(t,n){super(n),this.url=t,ih(this,n)}toString(){return PC(this._root)}};function ih(e,t){t.value._routerState=e,t.children.forEach(n=>ih(e,n))}function PC(e){let t=e.children.length>0?` { ${e.children.map(PC).join(`, `)} } `:``;return`${e.value}${t}`}function Up(e){if(e.snapshot){let t=e.snapshot,n=e._futureSnapshot;e.snapshot=n,Lt(t.queryParams,n.queryParams)||e.queryParamsSubject.next(n.queryParams),t.fragment!==n.fragment&&e.fragmentSubject.next(n.fragment),Lt(t.params,n.params)||e.paramsSubject.next(n.params),aN(t.url,n.url)||e.urlSubject.next(n.url),Lt(t.data,n.data)||e.dataSubject.next(n.data)}else e.snapshot=e._futureSnapshot,e.dataSubject.next(e._futureSnapshot.data)}function Zp(e,t){let n=Lt(e.params,t.params)&&fN(e.url,t.url),r=!e.parent!=!t.parent;return n&&!r&&(!e.parent||Zp(e.parent,t.parent))}function LC(e){return typeof e.title==`string`||e.title===null}var FC=new y(``);var sh=(()=>{class e{activated=null;get activatedComponentRef(){return this.activated}_activatedRoute=null;name=T;activateEvents=new Ie;deactivateEvents=new Ie;attachEvents=new Ie;detachEvents=new Ie;routerOutletData=Nn();parentContexts=h(Dr);location=h(_n);changeDetector=h(lo);inputBinder=h(us,{optional:!0});supportsBindingToComponentInputs=!0;ngOnChanges(n){if(n.name){let{firstChange:r,previousValue:o}=n.name;if(r)return;this.isTrackedInParentContexts(o)&&(this.deactivate(),this.parentContexts.onChildOutletDestroyed(o)),this.initializeOutletWithName()}}ngOnDestroy(){this.isTrackedInParentContexts(this.name)&&this.parentContexts.onChildOutletDestroyed(this.name),this.inputBinder?.unsubscribeFromRouteData(this)}isTrackedInParentContexts(n){return this.parentContexts.getContext(n)?.outlet===this}ngOnInit(){this.initializeOutletWithName()}initializeOutletWithName(){if(this.parentContexts.onChildOutletCreated(this.name,this),this.activated)return;let n=this.parentContexts.getContext(this.name);n?.route&&(n.attachRef?this.attach(n.attachRef,n.route):this.activateWith(n.route,n.injector))}get isActivated(){return!!this.activated}get component(){if(!this.activated)throw new m(4012,!1);return this.activated.instance}get activatedRoute(){if(!this.activated)throw new m(4012,!1);return this._activatedRoute}get activatedRouteData(){return this._activatedRoute?this._activatedRoute.snapshot.data:{}}detach(){if(!this.activated)throw new m(4012,!1);this.location.detach();let n=this.activated;return this.activated=null,this._activatedRoute=null,this.detachEvents.emit(n.instance),n}attach(n,r){this.activated=n,this._activatedRoute=r,this.location.insert(n.hostView),this.inputBinder?.bindActivatedRouteToOutletComponent(this,this.location.injector),this.attachEvents.emit(n.instance)}deactivate(){if(this.activated){let n=this.component;this.inputBinder?.unsubscribeFromRouteData(this),this.activated.destroy(),this.activated=null,this._activatedRoute=null,this.deactivateEvents.emit(n)}}activateWith(n,r){if(this.isActivated)throw new m(4013,!1);this._activatedRoute=n;let o=this.location,s=n.snapshot.component,a=this.parentContexts.getOrCreateContext(this.name).children,l=new Yp(n,a,o.injector,this.routerOutletData);this.activated=o.createComponent(s,{index:o.length,injector:l,environmentInjector:r}),this.changeDetector.markForCheck(),this.inputBinder?.bindActivatedRouteToOutletComponent(this,this.location.injector),this.activateEvents.emit(this.activated.instance)}static ɵfac=function(r){return new(r||e)};static ɵdir=An({type:e,selectors:[[`router-outlet`]],inputs:{name:`name`,routerOutletData:[1,`routerOutletData`]},outputs:{activateEvents:`activate`,deactivateEvents:`deactivate`,attachEvents:`attach`,detachEvents:`detach`},exportAs:[`outlet`],features:[Tn]})}return e})();var Yp=class{route;childContexts;parent;outletData;constructor(t,n,r,o){this.route=t,this.childContexts=n,this.parent=r,this.outletData=o}get(t,n){return t===ln?this.route:t===Dr?this.childContexts:t===FC?this.outletData:this.parent.get(t,n)}};var us=new y(``);var jC=(()=>{class e{options;feature;outletDataSubscriptions=/* @__PURE__ */ new Map;outletSeenKeys=/* @__PURE__ */ new Map;outletEffects=/* @__PURE__ */ new Map;constructor(n,r=null){this.options=n,this.feature=r,this.options.queryParams??=!0}bindActivatedRouteToOutletComponent(n,r){this.unsubscribeFromRouteData(n),this.subscribeToRouteData(n,r)}unsubscribeFromRouteData(n){this.outletDataSubscriptions.get(n)?.unsubscribe(),this.outletDataSubscriptions.delete(n),this.outletSeenKeys.delete(n),this.outletEffects.get(n)?.forEach(r=>r.destroy()),this.outletEffects.delete(n)}subscribeToRouteData(n,r){let{activatedRoute:o}=n,i=[],s=[];if(this.feature?.createResourceOutletBindingEffects&&n.activatedComponentRef){let{handledKeys:l,createdEffects:u}=this.feature.createResourceOutletBindingEffects(n.activatedComponentRef,o);i.push(...u),s=l}i.length>0&&this.outletEffects.set(n,i);let a=js([this.options.queryParams?o.queryParams:A({}),o.params,o.data]).pipe(je(([l,u,c],d)=>(c=v(v(v(v({},l),u),c),o.resources),d===0?A(c):Promise.resolve(c)))).subscribe(l=>{if(!n.isActivated||!n.activatedComponentRef||n.activatedRoute!==o||o.component===null){this.unsubscribeFromRouteData(n);return}let u=lp(o.component);if(!u){this.unsubscribeFromRouteData(n);return}let c=this.outletSeenKeys.get(n);c||(c=/* @__PURE__ */ new Set,this.outletSeenKeys.set(n,c));for(let f of Object.keys(l))c.add(f);let d=this.options.unmatchedInputBehavior??`alwaysUndefined`;for(let{templateName:f}of u.inputs){if(s.includes(f))continue;let p=l[f];(p!==void 0||d===`alwaysUndefined`||c.has(f))&&n.activatedComponentRef.setInput(f,p)}});this.outletDataSubscriptions.set(n,a)}static ɵfac=function(r){Ai()};static ɵprov=b({token:e,factory:e.ɵfac})}return e})();var ah=(()=>{class e{static ɵfac=function(r){return new(r||e)};static ɵcmp=Ri({type:e,selectors:[[`ng-component`]],exportAs:[`emptyRouterOutlet`],decls:1,vars:0,template:function(r,o){r&1&&ml(0,`router-outlet`)},dependencies:[sh],encapsulation:2,changeDetection:1})}return e})();function lh(e){let t=e.children&&e.children.map(lh),n=t?O(v({},e),{children:t}):v({},e);return!n.component&&!n.loadComponent&&(t||n.loadChildren)&&n.outlet&&n.outlet!==T&&(n.component=ah),n}var go=`imperative`;var me=(function(e){return e[e.NavigationStart=0]=`NavigationStart`,e[e.NavigationEnd=1]=`NavigationEnd`,e[e.NavigationCancel=2]=`NavigationCancel`,e[e.NavigationError=3]=`NavigationError`,e[e.RoutesRecognized=4]=`RoutesRecognized`,e[e.ResolveStart=5]=`ResolveStart`,e[e.ResolveEnd=6]=`ResolveEnd`,e[e.GuardsCheckStart=7]=`GuardsCheckStart`,e[e.GuardsCheckEnd=8]=`GuardsCheckEnd`,e[e.RouteConfigLoadStart=9]=`RouteConfigLoadStart`,e[e.RouteConfigLoadEnd=10]=`RouteConfigLoadEnd`,e[e.ChildActivationStart=11]=`ChildActivationStart`,e[e.ChildActivationEnd=12]=`ChildActivationEnd`,e[e.ActivationStart=13]=`ActivationStart`,e[e.ActivationEnd=14]=`ActivationEnd`,e[e.Scroll=15]=`Scroll`,e[e.NavigationSkipped=16]=`NavigationSkipped`,e})(me||{});var Ke=class{id;url;constructor(t,n){this.id=t,this.url=n}};var Pn=class extends Ke{type=me.NavigationStart;navigationTrigger;restoredState;constructor(t,n,r=`imperative`,o=null){super(t,n),this.navigationTrigger=r,this.restoredState=o}toString(){return`NavigationStart(id: ${this.id}, url: '${this.url}')`}};var lt=class extends Ke{urlAfterRedirects;type=me.NavigationEnd;constructor(t,n,r){super(t,n),this.urlAfterRedirects=r}toString(){return`NavigationEnd(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}')`}};var Ee=(function(e){return e[e.Redirect=0]=`Redirect`,e[e.SupersededByNewNavigation=1]=`SupersededByNewNavigation`,e[e.NoDataFromResolver=2]=`NoDataFromResolver`,e[e.GuardRejected=3]=`GuardRejected`,e[e.Aborted=4]=`Aborted`,e})(Ee||{});var wo=(function(e){return e[e.IgnoredSameUrlNavigation=0]=`IgnoredSameUrlNavigation`,e[e.IgnoredByUrlHandlingStrategy=1]=`IgnoredByUrlHandlingStrategy`,e})(wo||{});var at=class extends Ke{reason;code;type=me.NavigationCancel;constructor(t,n,r,o){super(t,n),this.reason=r,this.code=o}toString(){return`NavigationCancel(id: ${this.id}, url: '${this.url}')`}};function BC(e){return e instanceof at&&(e.code===Ee.Redirect||e.code===Ee.SupersededByNewNavigation)}var jt=class extends Ke{reason;code;type=me.NavigationSkipped;constructor(t,n,r,o){super(t,n),this.reason=r,this.code=o}};var Cr=class extends Ke{error;target;type=me.NavigationError;constructor(t,n,r,o){super(t,n),this.error=r,this.target=o}toString(){return`NavigationError(id: ${this.id}, url: '${this.url}', error: ${this.error})`}};var rs=class extends Ke{urlAfterRedirects;state;type=me.RoutesRecognized;constructor(t,n,r,o){super(t,n),this.urlAfterRedirects=r,this.state=o}toString(){return`RoutesRecognized(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`}};var ru=class extends Ke{urlAfterRedirects;state;type=me.GuardsCheckStart;constructor(t,n,r,o){super(t,n),this.urlAfterRedirects=r,this.state=o}toString(){return`GuardsCheckStart(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`}};var ou=class extends Ke{urlAfterRedirects;state;shouldActivate;type=me.GuardsCheckEnd;constructor(t,n,r,o,i){super(t,n),this.urlAfterRedirects=r,this.state=o,this.shouldActivate=i}toString(){return`GuardsCheckEnd(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state}, shouldActivate: ${this.shouldActivate})`}};var iu=class extends Ke{urlAfterRedirects;state;type=me.ResolveStart;constructor(t,n,r,o){super(t,n),this.urlAfterRedirects=r,this.state=o}toString(){return`ResolveStart(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`}};var su=class extends Ke{urlAfterRedirects;state;type=me.ResolveEnd;constructor(t,n,r,o){super(t,n),this.urlAfterRedirects=r,this.state=o}toString(){return`ResolveEnd(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`}};var au=class{route;type=me.RouteConfigLoadStart;constructor(t){this.route=t}toString(){return`RouteConfigLoadStart(path: ${this.route.path})`}};var lu=class{route;type=me.RouteConfigLoadEnd;constructor(t){this.route=t}toString(){return`RouteConfigLoadEnd(path: ${this.route.path})`}};var uu=class{snapshot;type=me.ChildActivationStart;constructor(t){this.snapshot=t}toString(){return`ChildActivationStart(path: '${this.snapshot.routeConfig&&this.snapshot.routeConfig.path||``}')`}};var cu=class{snapshot;type=me.ChildActivationEnd;constructor(t){this.snapshot=t}toString(){return`ChildActivationEnd(path: '${this.snapshot.routeConfig&&this.snapshot.routeConfig.path||``}')`}};var du=class{snapshot;type=me.ActivationStart;constructor(t){this.snapshot=t}toString(){return`ActivationStart(path: '${this.snapshot.routeConfig&&this.snapshot.routeConfig.path||``}')`}};var fu=class{snapshot;type=me.ActivationEnd;constructor(t){this.snapshot=t}toString(){return`ActivationEnd(path: '${this.snapshot.routeConfig&&this.snapshot.routeConfig.path||``}')`}};var xo=class{routerEvent;position;anchor;scrollBehavior;type=me.Scroll;constructor(t,n,r,o){this.routerEvent=t,this.position=n,this.anchor=r,this.scrollBehavior=o}toString(){let t=this.position?`${this.position[0]}, ${this.position[1]}`:null;return`Scroll(anchor: '${this.anchor}', position: '${t}')`}};var Do=class{};var os=class{};var Co=class{url;navigationBehaviorOptions;constructor(t,n){this.url=t,this.navigationBehaviorOptions=n}};function PN(e){return!(e instanceof Do)&&!(e instanceof Co)&&!(e instanceof os)}function LN(e,t,n){let r=/* @__PURE__ */ new Set;return{newlyCreatedRoutes:r,state:new ts(is(e,t._root,n?n._root:void 0,r),t)}}function is(e,t,n,r){if(n&&e.shouldReuseRoute(t.value,n.value.snapshot)){let o=n.value;o._setPending(t.value);return new Pe(o,FN(e,t,n,r))}else{if(e.shouldAttach(t.value)){let s=e.retrieve(t.value);if(s!==null){let a=s.route;return a.value._setPending(t.value),a.children=t.children.map(l=>is(e,l,void 0,r)),a}}let o=jN(t.value);o._setPending(t.value),r.add(o);return new Pe(o,t.children.map(s=>is(e,s,void 0,r)))}}function FN(e,t,n,r){return t.children.map(o=>{for(let i of n.children)if(e.shouldReuseRoute(o.value,i.value.snapshot))return is(e,o,i,r);return is(e,o,void 0,r)})}function jN(e){return new ln(new ve(e.url),new ve(e.params),new ve(e.queryParams),new ve(e.fragment),new ve(e.data),e.outlet,e.component,e)}var Ln=class e extends Error{redirectTo;navigationBehaviorOptions;constructor(t,n){super(),this.redirectTo=t,this.navigationBehaviorOptions=n,Object.setPrototypeOf(this,e.prototype)}};var UC=`ngNavigationCancelingError`;function Xi(e,t){let{redirectTo:n,navigationBehaviorOptions:r}=On(t)?{redirectTo:t,navigationBehaviorOptions:void 0}:t,o=HC(!1,Ee.Redirect);return o.url=n,o.navigationBehaviorOptions=r,o}function HC(e,t){let n=/* @__PURE__ */ new Error(`NavigationCancelingError: ${e||``}`);return n[UC]=!0,n.cancellationCode=t,n}function BN(e){return VC(e)&&On(e.url)}function VC(e){return!!e&&e[UC]}var Kp=class{routeReuseStrategy;futureState;currState;forwardEvent;inputBindingEnabled;constructor(t,n,r,o,i){this.routeReuseStrategy=t,this.futureState=n,this.currState=r,this.forwardEvent=o,this.inputBindingEnabled=i}activate(t){let n=this.futureState._root,r=this.currState?this.currState._root:null;this.deactivateChildRoutes(n,r,t),Up(this.futureState.root),this.activateChildRoutes(n,r,t)}deactivateChildRoutes(t,n,r){let o=po(n);t.children.forEach(i=>{let s=i.value.outlet;this.deactivateRoutes(i,o[s],r),delete o[s]}),Object.values(o).forEach(i=>{this.deactivateRouteAndItsChildren(i,r)})}deactivateRoutes(t,n,r){let o=t.value,i=n?n.value:null;if(o===i)if(o.component){let s=r.getContext(o.outlet);s&&this.deactivateChildRoutes(t,n,s.children)}else this.deactivateChildRoutes(t,n,r);else i&&this.deactivateRouteAndItsChildren(n,r)}deactivateRouteAndItsChildren(t,n){t.value.component&&this.routeReuseStrategy.shouldDetach(t.value.snapshot)?this.detachAndStoreRouteSubtree(t,n):this.deactivateRouteAndOutlet(t,n)}detachAndStoreRouteSubtree(t,n){let r=n.getContext(t.value.outlet),o=r&&t.value.component?r.children:n,i=po(t);for(let s of Object.values(i))this.deactivateRouteAndItsChildren(s,o);if(r&&r.outlet){let s=r.outlet.detach(),a=r.children.contexts;r.resetChildren(),this.routeReuseStrategy.store(t.value.snapshot,{componentRef:s,route:t,contexts:a})}}deactivateRouteAndOutlet(t,n){let r=n.getContext(t.value.outlet),o=r&&t.value.component?r.children:n,i=po(t);for(let s of Object.values(i))this.deactivateRouteAndItsChildren(s,o);r&&(r.outlet&&(r.outlet.deactivate(),r.children.onOutletDeactivated()),r.attachRef=null,r.route=null),t.value._localInjector?.destroy()}activateChildRoutes(t,n,r){let o=po(n);t.children.forEach(i=>{this.activateRoutes(i,o[i.value.outlet],r),this.forwardEvent(new fu(i.value.snapshot))}),t.children.length&&this.forwardEvent(new cu(t.value.snapshot))}activateRoutes(t,n,r){let o=t.value,i=n?n.value:null;if(Up(o),o===i)if(o.component){let s=r.getOrCreateContext(o.outlet);this.activateChildRoutes(t,n,s.children)}else this.activateChildRoutes(t,n,r);else if(o.component){let s=r.getOrCreateContext(o.outlet);if(this.routeReuseStrategy.shouldAttach(o.snapshot)){let a=this.routeReuseStrategy.retrieve(o.snapshot);this.routeReuseStrategy.store(o.snapshot,null),s.children.onOutletReAttached(a.contexts),s.attachRef=a.componentRef,s.route=a.route.value,s.outlet&&s.outlet.attach(a.componentRef,a.route.value),Up(a.route.value),this.activateChildRoutes(t,null,s.children)}else s.attachRef=null,s.route=o,s.outlet&&s.outlet.activateWith(o,s.injector),this.activateChildRoutes(t,null,s.children)}else this.activateChildRoutes(t,null,r)}};var pu=class{path;route;constructor(t){this.path=t,this.route=this.path[this.path.length-1]}};var mo=class{component;route;constructor(t,n){this.component=t,this.route=n}};function UN(e,t,n){let r=e._root;return Ki(r,t?t._root:null,n,[r.value])}function HN(e){let t=e.routeConfig?e.routeConfig.canActivateChild:null;return!t||t.length===0?null:{node:e,guards:t}}function So(e,t){let n=Symbol(),r=t.get(e,n);return r===n?typeof e==`function`&&!Tc(e)?e:t.get(e):r}function Ki(e,t,n,r,o={canDeactivateChecks:[],canActivateChecks:[]}){let i=po(t);return e.children.forEach(s=>{VN(s,i[s.value.outlet],n,r.concat([s.value]),o),delete i[s.value.outlet]}),Object.entries(i).forEach(([s,a])=>Ji(a,n.getContext(s),n,o)),o}function VN(e,t,n,r,o={canDeactivateChecks:[],canActivateChecks:[]}){let i=e.value,s=t?t.value:null,a=n?n.getContext(e.value.outlet):null;if(s&&i.routeConfig===s.routeConfig){let l=$N(s,i,i.routeConfig.runGuardsAndResolvers);l?o.canActivateChecks.push(new pu(r)):(i.data=s.data,i._resolvedData=s._resolvedData),i.component?Ki(e,t,a?a.children:null,r,o):Ki(e,t,n,r,o),l&&a&&a.outlet&&a.outlet.isActivated&&o.canDeactivateChecks.push(new mo(a.outlet.component,s))}else s&&Ji(t,a,n,o),o.canActivateChecks.push(new pu(r)),i.component?Ki(e,null,a?a.children:null,r,o):Ki(e,null,n,r,o);return o}function $N(e,t,n){if(typeof n==`function`)return de(t._environmentInjector,()=>n(e,t));switch(n){case`pathParamsChange`:return!wr(e.url,t.url);case`pathParamsOrQueryParamsChange`:return!wr(e.url,t.url)||!Lt(e.queryParams,t.queryParams);case`always`:return!0;case`paramsOrQueryParamsChange`:return!Zp(e,t)||!Lt(e.queryParams,t.queryParams);default:return!Zp(e,t)}}function Ji(e,t,n,r){let o=po(e),i=e.value;Object.entries(o).forEach(([s,a])=>{i.component?t?Ji(a,t.children.getContext(s),t.children,r):Ji(a,null,null,r):Ji(a,n?n.getContext(s):null,n,r)}),i.component?t&&t.outlet&&t.outlet.isActivated?r.canDeactivateChecks.push(new mo(t.outlet.component,i)):r.canDeactivateChecks.push(new mo(null,i)):r.canDeactivateChecks.push(new mo(null,i))}function cs(e){return typeof e==`function`}function zN(e){return typeof e==`boolean`}function qN(e){return e&&cs(e.canLoad)}function GN(e){return e&&cs(e.canActivate)}function WN(e){return e&&cs(e.canActivateChild)}function ZN(e){return e&&cs(e.canDeactivate)}function YN(e){return e&&cs(e.canMatch)}function $C(e){return e instanceof Ht||e?.name===`EmptyError`}var Gl=Symbol(`INITIAL_VALUE`);function Eo(){return je(e=>js(e.map(t=>t.pipe(hn(1),pn(n=>{if(n instanceof Ln)return A(n);throw n}),ec(Gl)))).pipe(G(t=>{for(let n of t)if(n!==!0){if(n===Gl)return Gl;if(n===!1||KN(n))return n}return!0}),Ge(t=>t!==Gl),hn(1)))}function KN(e){return On(e)||e instanceof Ln}function zC(e){return new N(t=>{if(e.aborted){t.next(),t.complete();return}let n=()=>{t.next(),t.complete()};return e.addEventListener(`abort`,n),()=>e.removeEventListener(`abort`,n)})}function qC(e){return _o(zC(e))}function QN(e){return Se(t=>{let{targetSnapshot:n,currentSnapshot:r,guards:{canActivateChecks:o,canDeactivateChecks:i}}=t;return i.length===0&&o.length===0?A(O(v({},t),{guardsResult:!0})):XN(i,n,r).pipe(Se(s=>s&&zN(s)?JN(n,o,e):A(s)),G(s=>O(v({},t),{guardsResult:s})))})}function XN(e,t,n){return ie(e).pipe(Se(r=>oR(r.component,r.route,n,t)),Vt(r=>r!==!0,!0))}function JN(e,t,n){return ie(t).pipe(Hn(r=>Ar(tR(r.route.parent,n),eR(r.route,n),rR(e,r.path),nR(e,r.route))),Vt(r=>r!==!0,!0))}function eR(e,t){return e!==null&&t&&t(new du(e)),A(!0)}function tR(e,t){return e!==null&&t&&t(new uu(e)),A(!0)}function nR(e,t){let n=t.routeConfig?t.routeConfig.canActivate:null;if(!n||n.length===0)return A(!0);return A(n.map(o=>To(()=>{let i=t._environmentInjector,s=So(o,i);return ls(GN(s)?s.canActivate(t,e):de(i,()=>s(t,e))).pipe(Vt())}))).pipe(Eo())}function rR(e,t){let n=t[t.length-1];return A(t.slice(0,t.length-1).reverse().map(i=>HN(i)).filter(i=>i!==null).map(i=>To(()=>{return A(i.guards.map(a=>{let l=i.node._environmentInjector,u=So(a,l);return ls(WN(u)?u.canActivateChild(n,e):de(l,()=>u(n,e))).pipe(Vt())})).pipe(Eo())}))).pipe(Eo())}function oR(e,t,n,r){let o=t&&t.routeConfig?t.routeConfig.canDeactivate:null;if(!o||o.length===0)return A(!0);return A(o.map(s=>{let a=t._environmentInjector,l=So(s,a);return uh(()=>ZN(l)?l.canDeactivate(e,t,n,r):de(a,()=>l(e,t,n,r))).pipe(Vt())})).pipe(Eo())}function iR(e,t,n,r,o){let i=t.canLoad;if(i===void 0||i.length===0)return A(!0);return A(i.map(a=>{let l=So(a,e),u=uh(()=>qN(l)?l.canLoad(t,n):de(e,()=>l(t,n)));return o?u.pipe(qC(o)):u})).pipe(Eo(),GC(r))}function uh(e){try{return ls(e())}catch(t){return new N(n=>n.error(t))}}function GC(e){return ys(Qe(t=>{if(typeof t!=`boolean`)throw Xi(e,t)}),G(t=>t===!0))}function sR(e,t,n,r,o,i){let s=t.canMatch;if(!s||s.length===0)return A(!0);return A(s.map(l=>{let u=So(l,e);return uh(()=>YN(u)?u.canMatch(t,n,o):de(e,()=>u(t,n,o))).pipe(qC(i))})).pipe(Eo(),GC(r))}var Pt=class e extends Error{name=`NoMatch`;segmentGroup;constructor(t){super(),this.segmentGroup=t||null,Object.setPrototypeOf(this,e.prototype)}};var ss=class e extends Error{urlTree;name=`AbsoluteRedirect`;constructor(t){super(),this.urlTree=t,Object.setPrototypeOf(this,e.prototype)}};function aR(e){throw new m(4e3,!1)}function lR(e){throw HC(!1,Ee.GuardRejected)}var Qp=class{urlSerializer;urlTree;constructor(t,n){this.urlSerializer=t,this.urlTree=n}lineralizeSegments(t,n){return P(this,null,function*(){let r=[],o=n.root;for(;;){if(r=r.concat(o.segments),o.numberOfChildren===0)return r;if(o.numberOfChildren>1||!o.children[T])throw aR(`${t.redirectTo}`);o=o.children[T]}})}applyRedirectCommands(t,n,r,o,i){return P(this,null,function*(){let s=yield uR(n,o,i);if(s instanceof Le)throw new ss(s);let a=this.applyRedirectCreateUrlTree(s,this.urlSerializer.parse(s),t,r);if(s[0]===`/`)throw new ss(a);return a})}applyRedirectCreateUrlTree(t,n,r,o){return new Le(this.createSegmentGroup(t,n.root,r,o),this.createQueryParams(n.queryParams,this.urlTree.queryParams),n.fragment)}createQueryParams(t,n){let r={};return Object.entries(t).forEach(([o,i])=>{if(typeof i==`string`&&i[0]===`:`){let a=i.substring(1);r[o]=n[a]}else r[o]=i}),r}createSegmentGroup(t,n,r,o){let i=this.createSegments(t,n.segments,r,o),s=Object.create(null);return Object.entries(n.children).forEach(([a,l])=>{s[a]=this.createSegmentGroup(t,l,r,o)}),new F(i,s)}createSegments(t,n,r,o){return n.map(i=>i.path[0]===`:`?this.findPosParam(t,i,o):this.findOrReturn(i,r))}findPosParam(t,n,r){let o=r[n.path.substring(1)];if(!o)throw new m(4001,!1);return o}findOrReturn(t,n){let r=0;for(let o of n){if(o.path===t.path)return n.splice(r),o;r++}return t}};function uR(e,t,n){if(typeof e==`string`)return Promise.resolve(e);let r=e;return Kl(ls(de(n,()=>r(t))))}function cR(e,t){return e.providers&&!e._injector&&(e._injector=Ni(e.providers,t,`Route: ${e.path}`)),e._injector??t}function Ft(e){return e.outlet||T}function dR(e,t){let n=e.filter(r=>Ft(r)===t);return n.push(...e.filter(r=>Ft(r)!==t)),n}var Xp={matched:!1,consumedSegments:[],remainingSegments:[],parameters:{},positionalParamSegments:{}};function WC(e){return{routeConfig:e.routeConfig,url:e.url,params:e.params,queryParams:e.queryParams,fragment:e.fragment,data:e.data,outlet:e.outlet,title:e.title,paramMap:e.paramMap,queryParamMap:e.queryParamMap}}function fR(e,t,n,r,o,i,s){let a=ZC(e,t,n);if(!a.matched)return A(a);let l=WC(i(a));return r=cR(t,r),sR(r,t,n,o,l,s).pipe(G(u=>u===!0?a:v({},Xp)))}function ZC(e,t,n){if(t.path===``)return t.pathMatch===`full`&&(e.hasChildren()||n.length>0)?v({},Xp):{matched:!0,consumedSegments:[],remainingSegments:n,parameters:{},positionalParamSegments:{}};let o=(t.matcher||vC)(n,e,t);if(!o)return v({},Xp);let i={};Object.entries(o.posParams??{}).forEach(([a,l])=>{i[a]=l.path});let s=o.consumed.length>0?v(v({},i),o.consumed[o.consumed.length-1].parameters):i;return{matched:!0,consumedSegments:o.consumed,remainingSegments:n.slice(o.consumed.length),parameters:s,positionalParamSegments:o.posParams??{}}}function gC(e,t,n,r){return n.length>0&&gR(e,n,r)?{segmentGroup:new F(t,hR(r,new F(n,e.children))),slicedSegments:[]}:n.length===0&&mR(e,n,r)?{segmentGroup:new F(e.segments,pR(e,n,r,e.children)),slicedSegments:n}:{segmentGroup:new F(e.segments,e.children),slicedSegments:n}}function pR(e,t,n,r){let o={};for(let i of n)if(gu(e,t,i)&&!r[Ft(i)]){let s=new F([],{});o[Ft(i)]=s}return v(v({},r),o)}function hR(e,t){let n={};n[T]=t;for(let r of e)if(r.path===``&&Ft(r)!==T){let o=new F([],{});n[Ft(r)]=o}return n}function gR(e,t,n){return n.some(r=>gu(e,t,r)&&Ft(r)!==T)}function mR(e,t,n){return n.some(r=>gu(e,t,r))}function gu(e,t,n){return(e.hasChildren()||t.length>0)&&n.pathMatch===`full`?!1:n.path===``}function vR(e,t,n){return t.length===0&&!e.hasChildren()}var Jp=class{};function yR(e,t,n,r,o,i,s,a){return P(this,null,function*(){return new eh(e,t,n,r,o,s,i,a).recognize()})}var wR=31;var eh=class{injector;configLoader;rootComponentType;config;urlTree;paramsInheritanceStrategy;urlSerializer;abortSignal;applyRedirects;absoluteRedirectCount=0;allowRedirects=!0;queryParams;constructor(t,n,r,o,i,s,a,l){this.injector=t,this.configLoader=n,this.rootComponentType=r,this.config=o,this.urlTree=i,this.paramsInheritanceStrategy=s,this.urlSerializer=a,this.abortSignal=l,this.applyRedirects=new Qp(this.urlSerializer,this.urlTree),this.queryParams=Object.freeze(v({},this.urlTree.queryParams))}noMatchError(t){return new m(4002,`'${t.segmentGroup}'`)}recognize(){return P(this,null,function*(){let t=gC(this.urlTree.root,[],[],this.config).segmentGroup,{children:n,rootSnapshot:r}=yield this.match(t),i=new ns(``,new Pe(r,n)),s=_C(r,[],this.urlTree.queryParams,this.urlTree.fragment);return s.queryParams=this.urlTree.queryParams,i.url=this.urlSerializer.serialize(s),{state:i,tree:s}})}match(t){return P(this,null,function*(){let n=new yo([],Object.freeze({}),this.queryParams,this.urlTree.fragment,Object.freeze({}),T,this.rootComponentType,null,{},this.injector);try{return{children:yield this.processSegmentGroup(this.injector,this.config,t,T,n),rootSnapshot:n}}catch(r){if(r instanceof ss)return this.absoluteRedirectCount++,this.absoluteRedirectCount>wR&&(this.allowRedirects=!1),this.urlTree=r.urlTree,this.queryParams=Object.freeze(v({},this.urlTree.queryParams)),this.match(r.urlTree.root);throw r instanceof Pt?this.noMatchError(r):r}})}processSegmentGroup(t,n,r,o,i){return P(this,null,function*(){if(r.segments.length===0&&r.hasChildren())return this.processChildren(t,n,r,i);let s=yield this.processSegment(t,n,r,r.segments,o,!0,i);return s instanceof Pe?[s]:[]})}processChildren(t,n,r,o){return P(this,null,function*(){let i=[];for(let l of Object.keys(r.children))l===`primary`?i.unshift(l):i.push(l);let s=[];for(let l of i){let u=r.children[l],c=dR(n,l),d=yield this.processSegment(t,c,u,u.segments,l,!0,o);d instanceof Pe&&s.push(d)}let a=YC(s);return xR(a),a})}processSegment(t,n,r,o,i,s,a){return P(this,null,function*(){for(let l of n)try{return yield this.processSegmentAgainstRoute(l._injector??t,n,l,r,o,i,s,a)}catch(u){if(u instanceof Pt||$C(u))continue;throw u}if(vR(r,o))return new Jp;throw new Pt(r)})}processSegmentAgainstRoute(t,n,r,o,i,s,a,l){return P(this,null,function*(){if(Ft(r)!==s&&(s===T||!gu(o,i,r)||!r.children?.length&&!r.loadChildren||i.length===0&&!o.hasChildren()))throw new Pt(o);if(r.redirectTo===void 0)return this.matchSegmentAgainstRoute(t,o,r,i,s,l);if(this.allowRedirects&&a)return this.expandSegmentAgainstRouteUsingRedirect(t,o,n,r,i,s,l);throw new Pt(o)})}expandSegmentAgainstRouteUsingRedirect(t,n,r,o,i,s,a){return P(this,null,function*(){let{matched:l,parameters:u,consumedSegments:c,positionalParamSegments:d,remainingSegments:f}=ZC(n,o,i);if(!l)throw new Pt(n);let p=this.createSnapshot(t,o,i,u,a);if(this.abortSignal.aborted)throw new Error(this.abortSignal.reason);let g=yield this.applyRedirects.applyRedirectCommands(c,o.redirectTo,d,WC(p),t),D=yield this.applyRedirects.lineralizeSegments(o,g);return this.processSegment(t,r,n,D.concat(f),s,!1,a)})}createSnapshot(t,n,r,o,i){let s=new yo(r,o,this.queryParams,this.urlTree.fragment,ER(n),Ft(n),n.component??n._loadedComponent??null,n,SR(n),t),a=oh(s,i,this.paramsInheritanceStrategy);return s.params=a.params,s.data=a.data,s}matchSegmentAgainstRoute(t,n,r,o,i,s){return P(this,null,function*(){if(this.abortSignal.aborted)throw new Error(this.abortSignal.reason);let a=pe=>this.createSnapshot(t,r,pe.consumedSegments,pe.parameters,s),l=yield Kl(fR(n,r,o,t,this.urlSerializer,a,this.abortSignal));if(r.path===`**`&&(n.children={}),!l?.matched)throw new Pt(n);t=r._injector??t;let{routes:u}=yield this.getChildConfig(t,r,o),c=r._loadedInjector??t,{parameters:d,consumedSegments:f,remainingSegments:p}=l,g=this.createSnapshot(t,r,f,d,s),D=Ft(r)===i,{segmentGroup:w,slicedSegments:M}=D?gC(n,f,p,u):{segmentGroup:n,slicedSegments:p};if(D&&M.length===0&&w.hasChildren())return new Pe(g,yield this.processChildren(c,u,w,g));if(D&&u.length===0&&M.length===0)return new Pe(g,[]);let R=yield this.processSegment(c,u,w,M,D?T:i,!0,g);if(!D&&!(R instanceof Pe))throw new Pt(n);return new Pe(g,R instanceof Pe?[R]:[])})}getChildConfig(t,n,r){return P(this,null,function*(){if(n.children)return{routes:n.children,injector:t};if(n.loadChildren){if(n._loadedRoutes!==void 0){let i=n._loadedNgModuleFactory;return i&&!n._loadedInjector&&(n._loadedInjector=i.create(t).injector),{routes:n._loadedRoutes,injector:n._loadedInjector}}if(this.abortSignal.aborted)throw new Error(this.abortSignal.reason);if(yield Kl(iR(t,n,r,this.urlSerializer,this.abortSignal))){let i=yield this.configLoader.loadChildren(t,n);return n._loadedRoutes=i.routes,n._loadedInjector=i.injector,n._loadedNgModuleFactory=i.factory,i}throw lR(n)}return{routes:[],injector:t}})}};function xR(e){e.sort((t,n)=>t.value.outlet===T?-1:n.value.outlet===T?1:t.value.outlet.localeCompare(n.value.outlet))}function DR(e){let t=e.value.routeConfig;return t&&t.path===``}function YC(e){let t=[],n=/* @__PURE__ */ new Set;for(let o of e){if(!DR(o)){t.push(o);continue}let i=t.find(s=>o.value.routeConfig===s.value.routeConfig);i!==void 0?(i.children.push(...o.children),n.add(i)):t.push(o)}for(let o of n){let i=YC(o.children);t.push(new Pe(o.value,i))}let r=t.filter(o=>!n.has(o));return CR(r),r}function CR(e){let t=Object.create(null);e.forEach(n=>{let r=t[n.value.outlet];if(r){r.url.map(s=>s.toString()).join(`/`);n.value.url.map(s=>s.toString()).join(`/`);throw new m(4006,!1)}t[n.value.outlet]=n.value})}function ER(e){return e.data||{}}function SR(e){return e.resolve||{}}function IR(e,t,n,r,o,i,s){return Se(a=>P(null,null,function*(){let{state:l,tree:u}=yield yR(e,t,n,r,a.extractedUrl,o,i,s);return O(v({},a),{targetSnapshot:l,urlAfterRedirects:u})}))}function bR(e){return Se(t=>{let{targetSnapshot:n,guards:{canActivateChecks:r}}=t;if(!r.length)return A(t);let o=new Set(r.map(a=>a.route)),i=/* @__PURE__ */ new Set;for(let a of o)if(!i.has(a))for(let l of KC(a))i.add(l);let s=0;return ie(i).pipe(Hn(a=>o.has(a)?MR(a,n,e):(a.data=oh(a,a.parent,e).resolve,A(void 0))),Qe(()=>s++),Bs(1),Se(a=>s===i.size?A(t):ye))})}function KC(e){return[e,...e.children.map(n=>KC(n)).flat()]}function MR(e,t,n){let r=e.routeConfig,o=e._resolve;return r?.title!==void 0&&!LC(r)&&(o[as]=r.title),To(()=>(e.data=oh(e,e.parent,n).resolve,TR(o,e,t).pipe(G(i=>(e._resolvedData=i,e.data=v(v({},e.data),i),null)))))}function TR(e,t,n){let r=Vp(e);if(r.length===0)return A({});let o={};return ie(r).pipe(Se(i=>_R(e[i],t,n).pipe(Vt(),Qe(s=>{if(s instanceof Ln)throw Xi(new kn,s);o[i]=s}))),Bs(1),G(()=>o),pn(i=>$C(i)?ye:Ju(i)))}function _R(e,t,n){let r=t._environmentInjector,o=So(e,r);return ls(o.resolve?o.resolve(t,n):de(r,()=>o(t,n)))}var ch=new y(``);function th(e){return je(t=>{let n=e(t);return n?ie(n).pipe(G(()=>t)):A(t)})}var dh=(()=>{class e{buildTitle(n){let r,o=n.root;for(;o!==void 0;)r=this.getResolvedTitleForRoute(o)??r,o=o.children.find(i=>i.outlet===T);return r}getResolvedTitleForRoute(n){return n.data[as]}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:()=>h(QC)})}return e})();var QC=(()=>{class e extends dh{title;constructor(n){super(),this.title=n}updateTitle(n){let r=this.buildTitle(n);r!==void 0&&this.title.setTitle(r)}static ɵfac=function(r){return new(r||e)(S(uC))};static ɵprov=b({token:e,factory:e.ɵfac,providedIn:`root`})}return e})();var Io=new y(``,{factory:()=>({})});var ds=new y(``);var XC=(()=>{class e{componentLoaders=/* @__PURE__ */ new WeakMap;childrenLoaders=/* @__PURE__ */ new WeakMap;onLoadStartListener;onLoadEndListener;compiler=h(op);loadComponent(n,r){return P(this,null,function*(){if(this.componentLoaders.get(r))return this.componentLoaders.get(r);if(r._loadedComponent)return Promise.resolve(r._loadedComponent);this.onLoadStartListener&&this.onLoadStartListener(r);let o=P(this,null,function*(){try{let s=yield eE(ap(yield wC(de(n,()=>r.loadComponent()))));return this.onLoadEndListener&&this.onLoadEndListener(r),r._loadedComponent=s,s}finally{this.componentLoaders.delete(r)}});return this.componentLoaders.set(r,o),o})}loadChildren(n,r){if(this.childrenLoaders.get(r))return this.childrenLoaders.get(r);if(r._loadedRoutes)return Promise.resolve({routes:r._loadedRoutes,injector:r._loadedInjector});this.onLoadStartListener&&this.onLoadStartListener(r);let o=P(this,null,function*(){try{let i=yield JC(r,this.compiler,n,this.onLoadEndListener);return r._loadedRoutes=i.routes,r._loadedInjector=i.injector,r._loadedNgModuleFactory=i.factory,i}finally{this.childrenLoaders.delete(r)}});return this.childrenLoaders.set(r,o),o}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();function JC(e,t,n,r){return P(this,null,function*(){let i=yield eE(ap(yield wC(de(n,()=>e.loadChildren())))),s;i instanceof fl||Array.isArray(i)?s=i:s=yield t.compileModuleAsync(i),r&&r(e);let a,l,c;return Array.isArray(s)?l=s:(a=s.create(n).injector,c=s,l=a.get(ds,[],{optional:!0,self:!0}).flat()),{routes:l.map(lh),injector:a,factory:c}})}function eE(e){return P(this,null,function*(){return e})}var mu=(()=>{class e{static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:()=>h(AR)})}return e})();var AR=(()=>{class e{shouldProcessUrl(n){return!0}extract(n){return n}merge(n,r){return n}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();var fh=new y(``);var ph=new y(``);function tE(e,t,n,r){let o=e.get(ph),i=e.get(Z);if(r){o.skipNextTransition=!1;return}if(!i.startViewTransition||o.skipNextTransition)return o.skipNextTransition=!1,new Promise(c=>setTimeout(c));let s,a=new Promise(c=>{s=c}),l=i.startViewTransition(()=>(s(),NR(e)));l.updateCallbackDone.catch(c=>{}),l.ready.catch(c=>{}),l.finished.catch(c=>{});let{onViewTransitionCreated:u}=o;return u&&de(e,()=>u({transition:l,from:t,to:n})),a}function NR(e){return new Promise(t=>{bi({read:()=>setTimeout(t)},{injector:e})})}var RR=()=>{};var nE=new y(``);var hh=(()=>{class e{currentNavigation=ee(null,{equal:()=>!1});currentTransition=null;lastSuccessfulNavigation=ee(null);events=new oe;transitionAbortWithErrorSubject=new oe;configLoader=h(XC);environmentInjector=h(te);destroyRef=h(De);urlSerializer=h(Er);rootContexts=h(Dr);location=h(mr);inputBindingEnabled=h(us,{optional:!0})!==null;titleStrategy=h(dh);options=h(Io,{optional:!0})||{};paramsInheritanceStrategy=this.options.paramsInheritanceStrategy||ON;urlHandlingStrategy=h(mu);createViewTransition=h(fh,{optional:!0});navigationErrorHandler=h(nE,{optional:!0});routerResourcesFeature=h(ch,{optional:!0});navigationId=0;get hasRequestedNavigation(){return this.navigationId!==0}transitions;afterPreactivation=()=>A(void 0);rootComponentType=null;destroyed=!1;constructor(){let n=o=>this.events.next(new au(o)),r=o=>this.events.next(new lu(o));this.configLoader.onLoadEndListener=r,this.configLoader.onLoadStartListener=n,this.destroyRef.onDestroy(()=>{this.destroyed=!0})}complete(){this.transitions?.complete()}handleNavigationRequest(n){let r=++this.navigationId;Y(()=>{this.transitions?.next(O(v({},n),{extractedUrl:this.urlHandlingStrategy.extract(n.rawUrl),targetSnapshot:null,targetRouterState:null,guards:{canActivateChecks:[],canDeactivateChecks:[]},guardsResult:null,id:r,routesRecognizeHandler:{},beforeActivateHandler:{}}))})}setupNavigations(n){return this.transitions=new ve(null),this.transitions.pipe(Ge(r=>r!==null),je(r=>{let o=!0,i=!1,s=new AbortController,a=()=>!i&&this.currentTransition?.id===r.id;return A(r).pipe(je(l=>{if(this.navigationId>r.id)return this.cancelNavigationTransition(r,``,Ee.SupersededByNewNavigation),ye;this.currentTransition=r;let u=this.lastSuccessfulNavigation();this.currentNavigation.set({id:l.id,initialUrl:l.rawUrl,extractedUrl:l.extractedUrl,targetBrowserUrl:typeof l.extras.browserUrl==`string`?this.urlSerializer.parse(l.extras.browserUrl):l.extras.browserUrl,trigger:l.source,extras:l.extras,previousNavigation:u?O(v({},u),{previousNavigation:null}):null,abort:()=>s.abort(),routesRecognizeHandler:l.routesRecognizeHandler,beforeActivateHandler:l.beforeActivateHandler});let c=!n.navigated||this.isUpdatingInternalState()||this.isUpdatedBrowserUrl(),d=l.extras.onSameUrlNavigation??n.onSameUrlNavigation;if(!c&&d!==`reload`)return this.events.next(new jt(l.id,this.urlSerializer.serialize(l.rawUrl),``,wo.IgnoredSameUrlNavigation)),l.resolve(!1),ye;if(this.urlHandlingStrategy.shouldProcessUrl(l.rawUrl))return A(l).pipe(je(f=>(this.events.next(new Pn(f.id,this.urlSerializer.serialize(f.extractedUrl),f.source,f.restoredState)),f.id!==this.navigationId?ye:Promise.resolve(f))),IR(this.environmentInjector,this.configLoader,this.rootComponentType,n.config,this.urlSerializer,this.paramsInheritanceStrategy,s.signal),Qe(f=>{r.targetSnapshot=f.targetSnapshot,r.urlAfterRedirects=f.urlAfterRedirects,this.currentNavigation.update(p=>(p.finalUrl=f.urlAfterRedirects,p)),this.events.next(new os)}),je(f=>ie(r.routesRecognizeHandler.deferredHandle??A(void 0)).pipe(G(()=>f))),Qe(()=>{let f=new rs(l.id,this.urlSerializer.serialize(l.extractedUrl),this.urlSerializer.serialize(l.urlAfterRedirects),l.targetSnapshot);this.events.next(f)}));if(c&&this.urlHandlingStrategy.shouldProcessUrl(l.currentRawUrl)){let{id:f,extractedUrl:p,source:g,restoredState:D,extras:w}=l,M=new Pn(f,this.urlSerializer.serialize(p),g,D);this.events.next(M);let R=OC(this.rootComponentType,this.environmentInjector).snapshot;return this.currentTransition=r=O(v({},l),{targetSnapshot:R,urlAfterRedirects:p,extras:O(v({},w),{skipLocationChange:!1,replaceUrl:!1})}),this.currentNavigation.update(pe=>(pe.finalUrl=p,pe)),A(r)}else return this.events.next(new jt(l.id,this.urlSerializer.serialize(l.extractedUrl),``,wo.IgnoredByUrlHandlingStrategy)),l.resolve(!1),ye}),G(l=>{let u=new ru(l.id,this.urlSerializer.serialize(l.extractedUrl),this.urlSerializer.serialize(l.urlAfterRedirects),l.targetSnapshot);return this.events.next(u),this.currentTransition=r=O(v({},l),{guards:UN(l.targetSnapshot,l.currentSnapshot,this.rootContexts)}),r}),QN(l=>this.events.next(l)),je(l=>{if(r.guardsResult=l.guardsResult,l.guardsResult&&typeof l.guardsResult!=`boolean`)throw Xi(this.urlSerializer,l.guardsResult);let u=new ou(l.id,this.urlSerializer.serialize(l.extractedUrl),this.urlSerializer.serialize(l.urlAfterRedirects),l.targetSnapshot,!!l.guardsResult);if(this.events.next(u),!a())return ye;if(!l.guardsResult)return this.cancelNavigationTransition(l,``,Ee.GuardRejected),ye;if(l.guards.canActivateChecks.length===0)return A(l);let c=new iu(l.id,this.urlSerializer.serialize(l.extractedUrl),this.urlSerializer.serialize(l.urlAfterRedirects),l.targetSnapshot);if(this.events.next(c),!a())return ye;let d=!1;return A(l).pipe(bR(this.paramsInheritanceStrategy),Qe({next:()=>{d=!0;let f=new su(l.id,this.urlSerializer.serialize(l.extractedUrl),this.urlSerializer.serialize(l.urlAfterRedirects),l.targetSnapshot);this.events.next(f)},complete:()=>{d||this.cancelNavigationTransition(l,``,Ee.NoDataFromResolver)}}))}),th(l=>{let u=d=>{let f=[];if(d.routeConfig?._loadedComponent)d.component=d.routeConfig?._loadedComponent;else if(d.routeConfig?.loadComponent){let p=d._environmentInjector;f.push(this.configLoader.loadComponent(p,d.routeConfig).then(g=>{d.component=g}))}for(let p of d.children)f.push(...u(p));return f},c=u(l.targetSnapshot.root);return c.length===0?A(l):ie(Promise.all(c).then(()=>l))}),je(l=>{let{newlyCreatedRoutes:u,state:c}=LN(n.routeReuseStrategy,l.targetSnapshot,l.currentRouterState);return this.currentTransition=r=l=O(v({},l),{targetRouterState:c,newlyCreatedRoutes:u}),this.currentNavigation.update(d=>(d.targetRouterState=c,d)),A(l)}),this.routerResourcesFeature?.setupAndRunResources(s.signal)??(l=>l),th(()=>this.afterPreactivation()),je(()=>{let{currentSnapshot:l,targetSnapshot:u}=r,c=this.createViewTransition?.(this.environmentInjector,l.root,u.root,r.hasUAVisualTransition);return c?ie(c).pipe(G(()=>r)):A(r)}),hn(1),je(l=>{o=!1,this.events.next(new Do);let u=r.beforeActivateHandler.deferredHandle;return u?ie(u.then(()=>l)):A(l)}),Qe(l=>{new Kp(n.routeReuseStrategy,r.targetRouterState,r.currentRouterState,u=>this.events.next(u),this.inputBindingEnabled).activate(this.rootContexts),l.newlyCreatedRoutes?.clear(),a()&&(rE(l.targetRouterState),i=!0,this.currentNavigation.update(u=>(u.abort=RR,u)),this.lastSuccessfulNavigation.set(Y(this.currentNavigation)),this.events.next(new lt(l.id,this.urlSerializer.serialize(l.extractedUrl),this.urlSerializer.serialize(l.urlAfterRedirects))),this.titleStrategy?.updateTitle(l.targetRouterState.snapshot),l.resolve(!0))}),_o(zC(s.signal).pipe(Ge(()=>!i&&o),Qe(()=>{this.cancelNavigationTransition(r,s.signal.reason+``,Ee.Aborted)}))),Qe({complete:()=>{i=!0}}),_o(this.transitionAbortWithErrorSubject.pipe(Qe(l=>{throw l}))),Nr(()=>{s.abort(),i||this.cancelNavigationTransition(r,``,Ee.SupersededByNewNavigation),this.currentTransition?.id===r.id&&(this.currentNavigation.set(null),this.currentTransition=null)}),pn(l=>{if(i=!0,mC(r),this.destroyed)return r.resolve(!1),ye;if(l instanceof Ln&&(l=Xi(this.urlSerializer,l)),VC(l))this.events.next(new at(r.id,this.urlSerializer.serialize(r.extractedUrl),l.message,l.cancellationCode)),BN(l)?this.events.next(new Co(l.url,l.navigationBehaviorOptions)):r.resolve(!1);else{let u=new Cr(r.id,this.urlSerializer.serialize(r.extractedUrl),l,r.targetSnapshot??void 0);try{let c=de(this.environmentInjector,()=>this.navigationErrorHandler?.(u));if(c instanceof Ln){let{message:d,cancellationCode:f}=Xi(this.urlSerializer,c);this.events.next(new at(r.id,this.urlSerializer.serialize(r.extractedUrl),d,f)),this.events.next(new Co(c.redirectTo,c.navigationBehaviorOptions))}else throw this.events.next(u),l}catch(c){this.options.resolveNavigationPromiseOnError?r.resolve(!1):r.reject(c)}}return ye}))}))}cancelNavigationTransition(n,r,o){mC(n);let i=new at(n.id,this.urlSerializer.serialize(n.extractedUrl),r,o);this.events.next(i),n.resolve(!1)}isUpdatingInternalState(){return this.currentTransition?.extractedUrl.toString()!==this.currentTransition?.currentUrlTree.toString()}isUpdatedBrowserUrl(){let n=this.urlHandlingStrategy.extract(this.urlSerializer.parse(this.location.path(!0))),r=Y(this.currentNavigation),o=r?.targetBrowserUrl??r?.extractedUrl;return n.toString()!==o?.toString()&&!r?.extras.skipLocationChange}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();function kR(e){return e!==go}function mC(e){for(let t of e.newlyCreatedRoutes??[])t._localInjector?.destroy(),t._localInjector=void 0;rE(e.targetRouterState)}function rE(e){if(!e)return;let t=n=>{n.value.pending?.set(!1),n.children.forEach(t)};t(e._root)}var oE=new y(``);var iE=(()=>{class e{static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:()=>h(OR)})}return e})();var hu=class{shouldDetach(t){return!1}store(t,n){}shouldAttach(t){return!1}retrieve(t){return null}shouldReuseRoute(t,n){return t.routeConfig===n.routeConfig}shouldDestroyInjector(t){return!0}};var OR=(()=>{class e extends hu{static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();var vu=(()=>{class e{urlSerializer=h(Er);options=h(Io,{optional:!0})||{};canceledNavigationResolution=this.options.canceledNavigationResolution||`replace`;location=h(mr);urlHandlingStrategy=h(mu);urlUpdateStrategy=this.options.urlUpdateStrategy||`deferred`;currentUrlTree=new Le;getCurrentUrlTree(){return this.currentUrlTree}rawUrlTree=this.currentUrlTree;getRawUrlTree(){return this.rawUrlTree}createBrowserPath({finalUrl:n,initialUrl:r,targetBrowserUrl:o}){let i=n!==void 0?this.urlHandlingStrategy.merge(n,r):r,s=o??i;return s instanceof Le?this.urlSerializer.serialize(s):s}routerUrlState(n){return n?.targetBrowserUrl===void 0||n?.finalUrl===void 0?{}:{ɵrouterUrl:this.urlSerializer.serialize(n.finalUrl)}}commitTransition({targetRouterState:n,finalUrl:r,initialUrl:o}){r&&n?(this.currentUrlTree=r,this.rawUrlTree=this.urlHandlingStrategy.merge(r,o),this.routerState=n):this.rawUrlTree=o}routerState=OC(null,h(te));getRouterState(){return this.routerState}_stateMemento=this.createStateMemento();get stateMemento(){return this._stateMemento}updateStateMemento(){this._stateMemento=this.createStateMemento()}createStateMemento(){return{rawUrlTree:this.rawUrlTree,currentUrlTree:this.currentUrlTree,routerState:this.routerState}}restoredState(){return this.location.getState()}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:()=>h(PR)})}return e})();var PR=(()=>{class e extends vu{currentPageId=0;lastSuccessfulId=-1;get browserPageId(){return this.canceledNavigationResolution!==`computed`?this.currentPageId:this.restoredState()?.ɵrouterPageId??this.currentPageId}registerNonRouterCurrentEntryChangeListener(n){return this.location.subscribe(r=>{r.type===`popstate`&&setTimeout(()=>{n(r.url,r.state,`popstate`,{replaceUrl:!0},r.hasUAVisualTransition)})})}handleRouterEvent(n,r){n instanceof Pn?this.updateStateMemento():n instanceof jt?this.commitTransition(r):n instanceof rs?this.urlUpdateStrategy===`eager`&&(r.extras.skipLocationChange||this.setBrowserUrl(this.createBrowserPath(r),r)):n instanceof Do?(this.commitTransition(r),this.urlUpdateStrategy===`deferred`&&!r.extras.skipLocationChange&&this.setBrowserUrl(this.createBrowserPath(r),r)):n instanceof at?BC(n)?n.code===Ee.Redirect&&this.routerState===r.targetRouterState&&this.resetInternalState(r):this.restoreHistory(r):n instanceof Cr?this.restoreHistory(r,!0):n instanceof lt&&(this.lastSuccessfulId=n.id,this.currentPageId=this.browserPageId)}setBrowserUrl(n,r){let{extras:o,id:i}=r,{replaceUrl:s,state:a}=o;if(this.location.isCurrentPathEqualTo(n)||s){let l=this.browserPageId,u=v(v({},a),this.generateNgRouterState(i,l,r));this.location.replaceState(n,``,u)}else{let l=v(v({},a),this.generateNgRouterState(i,this.browserPageId+1,r));this.location.go(n,``,l)}}restoreHistory(n,r=!1){if(this.canceledNavigationResolution===`computed`){let o=this.browserPageId,i=this.currentPageId-o;i!==0&&this.lastSuccessfulId!==-1?this.location.historyGo(i):this.getCurrentUrlTree()===n.finalUrl&&i===0&&(this.resetInternalState(n),this.resetUrlToCurrentUrlTree())}else this.canceledNavigationResolution===`replace`&&(r&&this.resetInternalState(n),this.resetUrlToCurrentUrlTree())}resetInternalState({finalUrl:n}){this.routerState=this.stateMemento.routerState,this.currentUrlTree=this.stateMemento.currentUrlTree,this.rawUrlTree=this.urlHandlingStrategy.merge(this.currentUrlTree,n??this.rawUrlTree)}resetUrlToCurrentUrlTree(){this.location.replaceState(this.urlSerializer.serialize(this.getRawUrlTree()),``,this.generateNgRouterState(this.lastSuccessfulId,this.currentPageId))}generateNgRouterState(n,r,o){return this.canceledNavigationResolution===`computed`?v({navigationId:n,ɵrouterPageId:r},this.routerUrlState(o)):v({navigationId:n},this.routerUrlState(o))}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();function gh(e,t){e.events.pipe(Ge(n=>n instanceof lt||n instanceof at||n instanceof Cr||n instanceof jt),G(n=>n instanceof lt||n instanceof jt?0:(n instanceof at?n.code===Ee.Redirect||n.code===Ee.SupersededByNewNavigation:!1)?2:1),Ge(n=>n!==2),hn(1)).subscribe(()=>{t()})}var un=(()=>{class e{get currentUrlTree(){return this.stateManager.getCurrentUrlTree()}get rawUrlTree(){return this.stateManager.getRawUrlTree()}disposed=!1;nonRouterCurrentEntryChangeSubscription;console=h(hl);stateManager=h(vu);options=h(Io,{optional:!0})||{};pendingTasks=h(It);urlUpdateStrategy=this.options.urlUpdateStrategy||`deferred`;navigationTransitions=h(hh);urlSerializer=h(Er);location=h(mr);urlHandlingStrategy=h(mu);injector=h(te);_events=new oe;get events(){return this._events}get routerState(){return this.stateManager.getRouterState()}navigated=!1;routeReuseStrategy=h(iE);injectorCleanup=h(oE,{optional:!0});onSameUrlNavigation=this.options.onSameUrlNavigation||`ignore`;config=h(ds,{optional:!0})?.flat()??[];componentInputBindingEnabled=!!h(us,{optional:!0});currentNavigation=this.navigationTransitions.currentNavigation.asReadonly();constructor(){this.resetConfig(this.config),this.navigationTransitions.setupNavigations(this).subscribe({error:n=>{}}),this.subscribeToNavigationEvents()}eventsSubscription=new he;subscribeToNavigationEvents(){let n=this.navigationTransitions.events.subscribe(r=>{try{let o=this.navigationTransitions.currentTransition,i=Y(this.navigationTransitions.currentNavigation);if(o!==null&&i!==null){if(this.stateManager.handleRouterEvent(r,i),r instanceof at&&r.code!==Ee.Redirect&&r.code!==Ee.SupersededByNewNavigation)this.navigated=!0;else if(r instanceof lt)this.navigated=!0,this.injectorCleanup?.(this.routeReuseStrategy,this.routerState,this.config);else if(r instanceof Co){let s=r.navigationBehaviorOptions,a=this.urlHandlingStrategy.merge(r.url,o.currentRawUrl),l=v({scroll:o.extras.scroll,browserUrl:o.extras.browserUrl,info:o.extras.info,skipLocationChange:o.extras.skipLocationChange,replaceUrl:o.extras.replaceUrl||this.urlUpdateStrategy===`eager`||kR(o.source)},s);this.scheduleNavigation(a,go,null,l,o.hasUAVisualTransition,{resolve:o.resolve,reject:o.reject,promise:o.promise})}}PN(r)&&this._events.next(r)}catch(o){this.navigationTransitions.transitionAbortWithErrorSubject.next(o)}});this.eventsSubscription.add(n)}resetRootComponentType(n){this.routerState.root.component=n,this.navigationTransitions.rootComponentType=n}initialNavigation(){this.setUpLocationChangeListener(),this.navigationTransitions.hasRequestedNavigation||this.navigateToSyncWithBrowser(this.location.path(!0),go,this.stateManager.restoredState(),{replaceUrl:!0})}setUpLocationChangeListener(){this.nonRouterCurrentEntryChangeSubscription??=this.stateManager.registerNonRouterCurrentEntryChangeListener((n,r,o,i,s)=>{this.navigateToSyncWithBrowser(n,o,r,i,s)})}navigateToSyncWithBrowser(n,r,o,i,s){let a=o?.navigationId?o:null,l=o?.ɵrouterUrl??n;if(o?.ɵrouterUrl&&(i=O(v({},i),{browserUrl:n})),o){let c=v({},o);delete c.navigationId,delete c.ɵrouterPageId,delete c.ɵrouterUrl,Object.keys(c).length!==0&&(i.state=c)}let u=this.parseUrl(l);this.scheduleNavigation(u,r,a,i,s).catch(c=>{this.disposed||this.injector.get($e)(c)})}get url(){return this.serializeUrl(this.currentUrlTree)}getCurrentNavigation(){return Y(this.navigationTransitions.currentNavigation)}get lastSuccessfulNavigation(){return this.navigationTransitions.lastSuccessfulNavigation}resetConfig(n){this.config=n.map(lh),this.navigated=!1}ngOnDestroy(){this.dispose()}dispose(){this._events.unsubscribe(),this.navigationTransitions.complete(),this.nonRouterCurrentEntryChangeSubscription?.unsubscribe(),this.nonRouterCurrentEntryChangeSubscription=void 0,this.disposed=!0,this.eventsSubscription.unsubscribe()}createUrlTree(n,r={}){let{relativeTo:o,queryParams:i,fragment:s,queryParamsHandling:a,preserveFragment:l}=r,u=l?this.currentUrlTree.fragment:s,c=null;switch(a??this.options.defaultQueryParamsHandling){case`merge`:c=v(v({},this.currentUrlTree.queryParams),i);break;case`preserve`:c=this.currentUrlTree.queryParams;break;default:c=i||null}let d;try{d=AC(o?o.snapshot:this.routerState.snapshot.root)}catch(f){(typeof n[0]!=`string`||n[0][0]!==`/`)&&(n=[]),d=this.currentUrlTree.root}return NC(d,n,c,u??null,this.urlSerializer)}navigateByUrl(n,r={skipLocationChange:!1}){let o=On(n)?n:this.parseUrl(n),i=this.urlHandlingStrategy.merge(o,this.rawUrlTree);return this.scheduleNavigation(i,go,null,r)}navigate(n,r={skipLocationChange:!1}){return LR(n),this.navigateByUrl(this.createUrlTree(n,r),r)}serializeUrl(n){return this.urlSerializer.serialize(n)}parseUrl(n){try{return this.urlSerializer.parse(n)}catch(r){return this.console.warn(et(4018,!1)),this.urlSerializer.parse(`/`)}}isActive(n,r){let o;if(r===!0?o=v({},nh):r===!1?o=v({},vo):o=v(v({},vo),r),On(n))return Ql(this.currentUrlTree,n,o);let i=this.parseUrl(n);return Ql(this.currentUrlTree,i,o)}scheduleNavigation(n,r,o,i,s,a){if(this.disposed)return Promise.resolve(!1);let l,u,c;a?(l=a.resolve,u=a.reject,c=a.promise):c=new Promise((f,p)=>{l=f,u=p});let d=this.pendingTasks.add();return gh(this,()=>{queueMicrotask(()=>this.pendingTasks.remove(d))}),this.navigationTransitions.handleNavigationRequest({source:r,restoredState:o,currentUrlTree:this.currentUrlTree,currentRawUrl:this.currentUrlTree,rawUrl:n,extras:i,hasUAVisualTransition:s,resolve:l,reject:u,promise:c,currentSnapshot:this.routerState.snapshot,currentRouterState:this.routerState}),c.catch(Promise.reject.bind(Promise))}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();function LR(e){for(let t=0;t<e.length;t++)if(e[t]==null)throw new m(4008,!1)}var FR=(()=>{class e{router=h(un);stateManager=h(vu);fragment=ee(``);queryParams=ee({});path=ee(``);serializer=h(Er);constructor(){this.updateState(),this.router.events?.subscribe(n=>{n instanceof lt&&this.updateState()})}updateState(){let{fragment:n,root:r,queryParams:o}=this.stateManager.getCurrentUrlTree();this.fragment.set(n),this.queryParams.set(o),this.path.set(this.serializer.serialize(new Le(r)))}static ɵfac=function(r){return new(r||e)};static ɵprov=z({token:e,factory:e.ɵfac})}return e})();var yu=(()=>{class e{router;route;tabIndexAttribute;renderer;el;locationStrategy;hrefAttributeValue=h(new El(`href`),{optional:!0});reactiveHref=ip(()=>{if(!this.isAnchorElement)return this.hrefAttributeValue;this.reactiveRouterState.path(),this._preserveFragment()&&this.reactiveRouterState.fragment();let n=r=>r===`preserve`||r===`merge`;return(n(this._queryParamsHandling())||n(this.options?.defaultQueryParamsHandling))&&this.reactiveRouterState.queryParams(),this.computeHref(this.createUrlTree())});get href(){return Y(this.reactiveHref)}set href(n){this.reactiveHref.set(n)}set target(n){this._target.set(n)}get target(){return Y(this._target)}_target=ee(void 0);set queryParams(n){this._queryParams.set(n)}get queryParams(){return Y(this._queryParams)}_queryParams=ee(void 0,{equal:()=>!1});set fragment(n){this._fragment.set(n)}get fragment(){return Y(this._fragment)}_fragment=ee(void 0);set queryParamsHandling(n){this._queryParamsHandling.set(n)}get queryParamsHandling(){return Y(this._queryParamsHandling)}_queryParamsHandling=ee(void 0);set state(n){this._state.set(n)}get state(){return Y(this._state)}_state=ee(void 0,{equal:()=>!1});set info(n){this._info.set(n)}get info(){return Y(this._info)}_info=ee(void 0,{equal:()=>!1});set relativeTo(n){this._relativeTo.set(n)}get relativeTo(){return Y(this._relativeTo)}_relativeTo=ee(void 0);set preserveFragment(n){this._preserveFragment.set(n)}get preserveFragment(){return Y(this._preserveFragment)}_preserveFragment=ee(!1);set skipLocationChange(n){this._skipLocationChange.set(n)}get skipLocationChange(){return Y(this._skipLocationChange)}_skipLocationChange=ee(!1);set replaceUrl(n){this._replaceUrl.set(n)}get replaceUrl(){return Y(this._replaceUrl)}_replaceUrl=ee(!1);browserUrl=Nn(void 0);isAnchorElement;onChanges=new oe;applicationErrorHandler=h($e);options=h(Io,{optional:!0});reactiveRouterState=h(FR);constructor(n,r,o,i,s,a){this.router=n,this.route=r,this.tabIndexAttribute=o,this.renderer=i,this.el=s,this.locationStrategy=a;let l=s.nativeElement.tagName?.toLowerCase();this.isAnchorElement=l===`a`||l===`area`||!!(typeof customElements==`object`&&customElements.get(l)?.observedAttributes?.includes?.(`href`))}setTabIndexIfNotOnNativeEl(n){this.tabIndexAttribute!=null||this.isAnchorElement||this.applyAttributeValue(`tabindex`,n)}ngOnChanges(n){this.onChanges.next(this)}routerLinkInput=ee(null);set routerLink(n){n==null?(this.routerLinkInput.set(null),this.setTabIndexIfNotOnNativeEl(null)):(On(n)?this.routerLinkInput.set(n):this.routerLinkInput.set(Array.isArray(n)?n:[n]),this.setTabIndexIfNotOnNativeEl(`0`))}onClick(n,r,o,i,s){let a=this.urlTree;if(a===null||this.isAnchorElement&&(n!==0||r||o||i||s||typeof this.target==`string`&&this.target!=`_self`))return!0;let l=this.browserUrl(),u=v({skipLocationChange:this.skipLocationChange,replaceUrl:this.replaceUrl,state:this.state,info:this.info},l!==void 0&&{browserUrl:l});return this.router.navigateByUrl(a,u)?.catch(c=>{this.applicationErrorHandler(c)}),!this.isAnchorElement}ngOnDestroy(){}applyAttributeValue(n,r){let o=this.renderer,i=this.el.nativeElement;r!==null?o.setAttribute(i,n,r):o.removeAttribute(i,n)}createUrlTree(){let n=this.routerLinkInput();return n===null||!this.router.createUrlTree?null:On(n)?n:this.router.createUrlTree(n,{relativeTo:this._relativeTo()!==void 0?this._relativeTo():this.route,queryParams:this._queryParams(),fragment:this._fragment(),queryParamsHandling:this._queryParamsHandling(),preserveFragment:this._preserveFragment()})}get urlTree(){return Y(()=>this.createUrlTree())}computeHref(n){return n!==null&&this.locationStrategy?this.locationStrategy?.prepareExternalUrl(this.router.serializeUrl(n))??``:null}static ɵfac=function(r){return new(r||e)(le(un),le(ln),Ci(`tabindex`),le(Mn),le(Tt),le(kt))};static ɵdir=An({type:e,selectors:[[``,`routerLink`,``]],hostVars:2,hostBindings:function(r,o){r&1&&yl(`click`,function(s){return o.onClick(s.button,s.ctrlKey,s.shiftKey,s.altKey,s.metaKey)}),r&2&&gl(`href`,o.reactiveHref(),yf)(`target`,o._target())},inputs:{target:`target`,queryParams:`queryParams`,fragment:`fragment`,queryParamsHandling:`queryParamsHandling`,state:`state`,info:`info`,relativeTo:`relativeTo`,preserveFragment:[2,`preserveFragment`,`preserveFragment`,ji],skipLocationChange:[2,`skipLocationChange`,`skipLocationChange`,ji],replaceUrl:[2,`replaceUrl`,`replaceUrl`,ji],browserUrl:[1,`browserUrl`],routerLink:`routerLink`},features:[Tn]})}return e})();var jR=(()=>{class e{router;element;renderer;cdr;links;classes=[];routerEventsSubscription;linkInputChangesSubscription;_isActive=!1;get isActive(){return this._isActive}routerLinkActiveOptions={exact:!1};ariaCurrentWhenActive;isActiveChange=new Ie;link=h(yu,{optional:!0});constructor(n,r,o,i){this.router=n,this.element=r,this.renderer=o,this.cdr=i,this.routerEventsSubscription=n.events.subscribe(s=>{s instanceof lt&&this.update()})}ngAfterContentInit(){A(this.links.changes,A(null)).pipe(_r()).subscribe(n=>{this.update(),this.subscribeToEachLinkOnChanges()})}subscribeToEachLinkOnChanges(){this.linkInputChangesSubscription?.unsubscribe();let n=[...this.links.toArray(),this.link].filter(r=>!!r).map(r=>r.onChanges);this.linkInputChangesSubscription=ie(n).pipe(_r()).subscribe(r=>{this._isActive!==this.isLinkActive(this.router)(r)&&this.update()})}set routerLinkActive(n){let r=n==null?[]:(Array.isArray(n)?n:n.split(` `)).filter(o=>!!o);for(let o of this.classes)r.includes(o)||this.renderer.removeClass(this.element.nativeElement,o);this.classes=r}ngOnChanges(n){this.update()}ngOnDestroy(){this.routerEventsSubscription.unsubscribe(),this.linkInputChangesSubscription?.unsubscribe()}update(){!this.links||!this.router.navigated||this.routerLinkActiveOptions===null&&!this._isActive||queueMicrotask(()=>{let n=this.hasActiveLinks();this.classes.forEach(r=>{n?this.renderer.addClass(this.element.nativeElement,r):this.renderer.removeClass(this.element.nativeElement,r)}),n&&this.ariaCurrentWhenActive!==void 0?this.renderer.setAttribute(this.element.nativeElement,`aria-current`,this.ariaCurrentWhenActive.toString()):this.renderer.removeAttribute(this.element.nativeElement,`aria-current`),this._isActive!==n&&(this._isActive=n,this.cdr.markForCheck(),this.isActiveChange.emit(n))})}isLinkActive(n){let r=this.routerLinkActiveOptions;if(r===null)return()=>!1;let o;return r===void 0?o=v({},vo):BR(r)?o=r:r.exact??!1?o=v({},nh):o=v({},vo),i=>{let s=i.urlTree;return s?Y(rh(s,n,o)):!1}}hasActiveLinks(){let n=this.isLinkActive(this.router);return this.link&&n(this.link)||this.links.some(n)}static ɵfac=function(r){return new(r||e)(le(un),le(Tt),le(Mn),le(lo))};static ɵdir=An({type:e,selectors:[[``,`routerLinkActive`,``]],contentQueries:function(r,o,i){if(r&1&&wl(i,yu,5),r&2){let s;ep(s=tp())&&(o.links=s)}},inputs:{routerLinkActiveOptions:`routerLinkActiveOptions`,ariaCurrentWhenActive:`ariaCurrentWhenActive`,routerLinkActive:`routerLinkActive`},outputs:{isActiveChange:`isActiveChange`},exportAs:[`routerLinkActive`],features:[Tn]})}return e})();function BR(e){let t=e;return!!(t.paths||t.matrixParams||t.queryParams||t.fragment)}var sE=new y(``);var UR=(()=>{class e{options;routerEventsSubscription;scrollEventsSubscription;lastId=0;lastSource=go;restoredId=0;store={};isHydrating=h(uf,{optional:!0})??!1;urlSerializer=h(Er);zone=h(W);viewportScroller=h(P0);transitions=h(hh);constructor(n){this.options=n,this.options.scrollPositionRestoration||=`disabled`,this.options.anchorScrolling||=`disabled`,this.isHydrating&&h(tn).whenStable().then(()=>{this.isHydrating=!1})}init(){this.options.scrollPositionRestoration!==`disabled`&&this.viewportScroller.setHistoryScrollRestoration(`manual`),this.routerEventsSubscription=this.createScrollEvents(),this.scrollEventsSubscription=this.consumeScrollEvents()}createScrollEvents(){return this.transitions.events.subscribe(n=>{n instanceof Pn?(this.store[this.lastId]=this.viewportScroller.getScrollPosition(),this.lastSource=n.navigationTrigger,this.restoredId=n.restoredState?n.restoredState.navigationId:0):n instanceof lt?(this.lastId=n.id,this.scheduleScrollEvent(n,this.urlSerializer.parse(n.urlAfterRedirects).fragment)):n instanceof jt&&n.code===wo.IgnoredSameUrlNavigation&&(this.lastSource=void 0,this.restoredId=0,this.scheduleScrollEvent(n,this.urlSerializer.parse(n.url).fragment))})}consumeScrollEvents(){return this.transitions.events.subscribe(n=>{if(!(n instanceof xo)||n.scrollBehavior===`manual`)return;let r={behavior:`instant`};n.position?this.options.scrollPositionRestoration===`top`?this.viewportScroller.scrollToPosition([0,0],r):this.options.scrollPositionRestoration===`enabled`&&this.viewportScroller.scrollToPosition(n.position,r):n.anchor&&this.options.anchorScrolling===`enabled`?this.viewportScroller.scrollToAnchor(n.anchor):this.options.scrollPositionRestoration!==`disabled`&&this.viewportScroller.scrollToPosition([0,0])})}scheduleScrollEvent(n,r){if(this.isHydrating)return;let o=Y(this.transitions.currentNavigation)?.extras.scroll;this.zone.runOutsideAngular(()=>P(this,null,function*(){yield new Promise(i=>{setTimeout(i),typeof requestAnimationFrame<`u`&&requestAnimationFrame(i)}),this.zone.run(()=>{this.transitions.events.next(new xo(n,this.lastSource===`popstate`?this.store[this.restoredId]:null,r,o))})}))}ngOnDestroy(){this.routerEventsSubscription?.unsubscribe(),this.scrollEventsSubscription?.unsubscribe()}static ɵfac=function(r){Ai()};static ɵprov=b({token:e,factory:e.ɵfac})}return e})();function HR(e,...t){return nt([{provide:ds,multi:!0,useValue:e},{provide:ln,useFactory:VR},{provide:Oi,multi:!0,useFactory:zR},t.map(n=>n.ɵproviders)])}function VR(){return h(un).routerState.root}function wu(e,t){return{ɵkind:e,ɵproviders:t}}function $R(e={}){return wu(4,[{provide:sE,useFactory:()=>new UR(e)}])}function zR(){let e=h(xe);return t=>{let n=e.get(tn);if(t!==n.components[0])return;let r=e.get(un),o=e.get(qR);e.get(GR)===1&&r.initialNavigation(),e.get(WR,null,{optional:!0})?.setUpPreloading(),e.get(sE,null,{optional:!0})?.init(),r.resetRootComponentType(n.componentTypes[0]),o.closed||(o.next(),o.complete(),o.unsubscribe())}}var qR=new y(``,{factory:()=>new oe});var GR=new y(``,{factory:()=>1});var WR=new y(``);function ZR(){return wu(6,[{provide:kt,useClass:mp}])}function YR(e={}){return wu(8,[{provide:us,useFactory:()=>new jC(e,h(ch,{optional:!0}))}])}function KR(e){ke(`NgRouterViewTransitions`);return wu(9,[{provide:fh,useValue:tE},{provide:ph,useValue:v({skipNextTransition:!!e?.skipInitialTransition},e)}])}var oz={NATIONAL_ADMIN:`National Admin`,CEO:`CEO, National CAMPA`,EDITORIAL:`National Editorial Team`,IT_MEDIA_CELL:`NCAMPA IT & Social Media Cell`,STATE_REVIEWER:`State/UT CAMPA (CEO)`,DFO:`DFO / Implementing Agency`,INSTITUTION:`Institution`};var aE=[`NATIONAL_ADMIN`,`CEO`,`EDITORIAL`,`IT_MEDIA_CELL`];var iz=[{value:`SNAPSHOTS`,label:`Snapshots / CAMPA at a Glance`},{value:`GIS_CORNER`,label:`GIS Corner`},{value:`SUCCESS_STORY`,label:`Success Story`},{value:`SCHEME_SPOTLIGHT`,label:`Scheme Spotlight`},{value:`FLORA_FAUNA`,label:`Flora & Fauna Corner`},{value:`COMMUNITY_LIVELIHOOD`,label:`Community & Livelihood`},{value:`SCIENCE_INNOVATION`,label:`Science & Innovation`},{value:`POLICY_GOVERNANCE`,label:`Policy & Governance`},{value:`EVENTS_OPPORTUNITIES`,label:`Upcoming Events & Opportunities`}];var sz=[{value:`Q1`,label:`Q1 (Apr-Jun)`,theme:`Preparing the Ground for Restoration`},{value:`Q2`,label:`Q2 (Jul-Sep)`,theme:`Season of Restoration`},{value:`Q3`,label:`Q3 (Oct-Dec)`,theme:`Nurturing Forest Recovery`},{value:`Q4`,label:`Q4 (Jan-Mar)`,theme:`Measuring Impact, Inspiring Change`}];var az=[`2023-2024`,`2024-2025`,`2025-2026`,`2026-2027`];var lz=[`Andaman and Nicobar Islands`,`Andhra Pradesh`,`Arunachal Pradesh`,`Assam`,`Bihar`,`Chandigarh`,`Chhattisgarh`,`Dadra and Nagar Haveli and Daman and Diu`,`Delhi`,`Goa`,`Gujarat`,`Haryana`,`Himachal Pradesh`,`Jammu and Kashmir`,`Jharkhand`,`Karnataka`,`Kerala`,`Ladakh`,`Lakshadweep`,`Madhya Pradesh`,`Maharashtra`,`Manipur`,`Meghalaya`,`Mizoram`,`Nagaland`,`Odisha`,`Puducherry`,`Punjab`,`Rajasthan`,`Sikkim`,`Tamil Nadu`,`Telangana`,`Tripura`,`Uttar Pradesh`,`Uttarakhand`,`West Bengal`];var mh=`chronicle.token`;var xu=`chronicle.user`;var lE=class e{http=h(zl);router=h(un);token=ee(localStorage.getItem(mh));user=ee(this.readUser());loggedIn=Nt(()=>!!this.token()&&!!this.user());role=Nt(()=>this.user()?.role??null);readUser(){try{return JSON.parse(localStorage.getItem(xu)||`null`)}catch(t){return null}}login(t,n,r){return P(this,null,function*(){let o=r===`parivesh`?`/api/auth/parivesh`:`/api/auth/login`,i=yield Os(this.http.post(o,{username:t,password:n}));return this.setSession(i.token,i.user),i.user})}setSession(t,n){localStorage.setItem(mh,t),localStorage.setItem(xu,JSON.stringify(n)),this.token.set(t),this.user.set(n)}refreshMe(){return P(this,null,function*(){if(this.token())try{let t=yield Os(this.http.get(`/api/auth/me`));localStorage.setItem(xu,JSON.stringify(t)),this.user.set(t)}catch(t){}})}logout(t=!0){localStorage.removeItem(mh),localStorage.removeItem(xu),this.token.set(null),this.user.set(null),t&&this.router.navigateByUrl(`/login`)}has(...t){let n=this.role();return!!n&&t.includes(n)}isNational(){return this.has(...aE)}fileUrl(t){return t?`/api/files/${t}?access_token=${encodeURIComponent(this.token()||``)}`:``}static ɵfac=function(n){return new(n||e)};static ɵprov=b({token:e,factory:e.ɵfac,providedIn:`root`})};var jm={activity:`
<svg
  class="lucide lucide-activity"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
</svg>
`,"arrow-down":`
<svg
  class="lucide lucide-arrow-down"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 5v14" />
  <path d="m19 12-7 7-7-7" />
</svg>
`,"arrow-left":`
<svg
  class="lucide lucide-arrow-left"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m12 19-7-7 7-7" />
  <path d="M19 12H5" />
</svg>
`,"arrow-right":`
<svg
  class="lucide lucide-arrow-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="m12 5 7 7-7 7" />
</svg>
`,"arrow-up":`
<svg
  class="lucide lucide-arrow-up"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m5 12 7-7 7 7" />
  <path d="M12 19V5" />
</svg>
`,award:`
<svg
  class="lucide lucide-award"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" />
  <circle cx="12" cy="8" r="6" />
</svg>
`,bell:`
<svg
  class="lucide lucide-bell"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10.268 21a2 2 0 0 0 3.464 0" />
  <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
</svg>
`,bird:`
<svg
  class="lucide lucide-bird"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 7h.01" />
  <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
  <path d="m20 7 2 .5-2 .5" />
  <path d="M10 18v3" />
  <path d="M14 17.75V21" />
  <path d="M7 18a6 6 0 0 0 3.84-10.61" />
</svg>
`,book:`
<svg
  class="lucide lucide-book-open"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 5v16" />
  <path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />
</svg>
`,bot:`
<svg
  class="lucide lucide-bot"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 8V4H8" />
  <rect width="16" height="12" x="4" y="8" rx="2" />
  <path d="M2 14h2" />
  <path d="M20 14h2" />
  <path d="M15 13v2" />
  <path d="M9 13v2" />
</svg>
`,building:`
<svg
  class="lucide lucide-building"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 10h.01" />
  <path d="M12 14h.01" />
  <path d="M12 6h.01" />
  <path d="M16 10h.01" />
  <path d="M16 14h.01" />
  <path d="M16 6h.01" />
  <path d="M8 10h.01" />
  <path d="M8 14h.01" />
  <path d="M8 6h.01" />
  <path d="M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
  <rect x="4" y="2" width="16" height="20" rx="2" />
</svg>
`,calendar:`
<svg
  class="lucide lucide-calendar"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 2v3" />
  <path d="M16 2v3" />
  <rect x="3" y="3" width="18" height="18" rx="2" />
  <path d="M3 9h18" />
</svg>
`,camera:`
<svg
  class="lucide lucide-camera"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" />
  <circle cx="12" cy="13" r="3" />
</svg>
`,chart:`
<svg
  class="lucide lucide-chart-column"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 3v16a2 2 0 0 0 2 2h16" />
  <path d="M18 17V9" />
  <path d="M13 17V5" />
  <path d="M8 17v-3" />
</svg>
`,check:`
<svg
  class="lucide lucide-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20 6 9 17l-5-5" />
</svg>
`,"chevron-down":`
<svg
  class="lucide lucide-chevron-down"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m6 9 6 6 6-6" />
</svg>
`,"chevron-left":`
<svg
  class="lucide lucide-chevron-left"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m15 18-6-6 6-6" />
</svg>
`,"chevron-right":`
<svg
  class="lucide lucide-chevron-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m9 18 6-6-6-6" />
</svg>
`,"chevron-up":`
<svg
  class="lucide lucide-chevron-up"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m18 15-6-6-6 6" />
</svg>
`,update:`
<svg
  class="lucide lucide-circle-arrow-up"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="m16 12-4-4-4 4" />
  <path d="M12 16V8" />
</svg>
`,"check-circle":`
<svg
  class="lucide lucide-circle-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="m16 9-5.5 5.5L8 12" />
</svg>
`,"x-circle":`
<svg
  class="lucide lucide-circle-x"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="m15 9-6 6" />
  <path d="m9 9 6 6" />
</svg>
`,"clipboard-check":`
<svg
  class="lucide lucide-clipboard-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
  <path d="m9 14 2 2 4-4" />
</svg>
`,clipboard:`
<svg
  class="lucide lucide-clipboard-list"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
  <path d="M12 11h4" />
  <path d="M12 16h4" />
  <path d="M8 11h.01" />
  <path d="M8 16h.01" />
</svg>
`,clock:`
<svg
  class="lucide lucide-clock"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M12 6v6l4 2" />
</svg>
`,"cols-2":`
<svg
  class="lucide lucide-columns-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M12 3v18" />
</svg>
`,"cols-3":`
<svg
  class="lucide lucide-columns-3"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M9 3v18" />
  <path d="M15 3v18" />
</svg>
`,"cols-4":`
<svg
  class="lucide lucide-columns-4"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M7.5 3v18" />
  <path d="M12 3v18" />
  <path d="M16.5 3v18" />
</svg>
`,copy:`
<svg
  class="lucide lucide-copy"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
</svg>
`,download:`
<svg
  class="lucide lucide-download"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 15V3" />
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  <path d="m7 10 5 5 5-5" />
</svg>
`,eye:`
<svg
  class="lucide lucide-eye"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
  <circle cx="12" cy="12" r="3" />
</svg>
`,external:`
<svg
  class="lucide lucide-external-link"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 3h6v6" />
  <path d="M10 14 21 3" />
  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
</svg>
`,file:`
<svg
  class="lucide lucide-file"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
</svg>
`,pdf:`
<svg
  class="lucide lucide-file-down"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
  <path d="M12 18v-6" />
  <path d="m9 15 3 3 3-3" />
</svg>
`,"file-image":`
<svg
  class="lucide lucide-file-image"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
  <circle cx="10" cy="12" r="2" />
  <path d="m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22" />
</svg>
`,"file-video":`
<svg
  class="lucide lucide-file-play"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
  <path d="M15.033 13.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56v-4.704a.645.645 0 0 1 .967-.56z" />
</svg>
`,excel:`
<svg
  class="lucide lucide-file-spreadsheet"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
  <path d="M8 13h2" />
  <path d="M14 13h2" />
  <path d="M8 17h2" />
  <path d="M14 17h2" />
</svg>
`,"file-text":`
<svg
  class="lucide lucide-file-text"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
  <path d="M10 9H8" />
  <path d="M16 13H8" />
  <path d="M16 17H8" />
</svg>
`,film:`
<svg
  class="lucide lucide-film"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M7 3v18" />
  <path d="M3 7.5h4" />
  <path d="M3 12h18" />
  <path d="M3 16.5h4" />
  <path d="M17 3v18" />
  <path d="M17 7.5h4" />
  <path d="M17 16.5h4" />
</svg>
`,flower:`
<svg
  class="lucide lucide-flower-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1" />
  <circle cx="12" cy="8" r="2" />
  <path d="M12 10v12" />
  <path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z" />
  <path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z" />
</svg>
`,folder:`
<svg
  class="lucide lucide-folder-open"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" />
</svg>
`,gallery:`
<svg
  class="lucide lucide-gallery-horizontal"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 3v18" />
  <rect width="12" height="18" x="6" y="3" rx="2" />
  <path d="M22 3v18" />
</svg>
`,gauge:`
<svg
  class="lucide lucide-gauge"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m12 14 4-4" />
  <path d="M3.34 19a10 10 0 1 1 17.32 0" />
</svg>
`,globe:`
<svg
  class="lucide lucide-globe"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
  <path d="M2 12h20" />
</svg>
`,grip:`
<svg
  class="lucide lucide-grip-vertical"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="9" cy="12" r="1" />
  <circle cx="9" cy="5" r="1" />
  <circle cx="9" cy="19" r="1" />
  <circle cx="15" cy="12" r="1" />
  <circle cx="15" cy="5" r="1" />
  <circle cx="15" cy="19" r="1" />
</svg>
`,handshake:`
<svg
  class="lucide lucide-handshake"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m11 17 2 2a1 1 0 1 0 3-3" />
  <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
  <path d="m21 3 1 11h-2" />
  <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
  <path d="M3 4h8" />
</svg>
`,"hard-hat":`
<svg
  class="lucide lucide-hard-hat"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5" />
  <path d="M14 6a6 6 0 0 1 6 6v3" />
  <path d="M4 15v-3a6 6 0 0 1 6-6" />
  <rect x="2" y="15" width="20" height="4" rx="1" />
</svg>
`,heading:`
<svg
  class="lucide lucide-heading-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M4 12h8" />
  <path d="M4 18V6" />
  <path d="M12 18V6" />
  <path d="M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1" />
</svg>
`,home:`
<svg
  class="lucide lucide-house"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
  <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
</svg>
`,image:`
<svg
  class="lucide lucide-image"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
  <circle cx="9" cy="9" r="2" />
  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
</svg>
`,"image-plus":`
<svg
  class="lucide lucide-image-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 5h6" />
  <path d="M19 2v6" />
  <path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" />
  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  <circle cx="9" cy="9" r="2" />
</svg>
`,info:`
<svg
  class="lucide lucide-info"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M12 16v-4" />
  <path d="M12 8h.01" />
</svg>
`,italic:`
<svg
  class="lucide lucide-italic"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <line x1="19" x2="10" y1="4" y2="4" />
  <line x1="14" x2="5" y1="20" y2="20" />
  <line x1="15" x2="9" y1="4" y2="20" />
</svg>
`,key:`
<svg
  class="lucide lucide-key-round"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
  <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
</svg>
`,landmark:`
<svg
  class="lucide lucide-landmark"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 18v-7" />
  <path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z" />
  <path d="M14 18v-7" />
  <path d="M18 18v-7" />
  <path d="M3 22h18" />
  <path d="M6 18v-7" />
</svg>
`,layers:`
<svg
  class="lucide lucide-layers"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
  <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
  <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
</svg>
`,dashboard:`
<svg
  class="lucide lucide-layout-dashboard"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="7" height="9" x="3" y="3" rx="1" />
  <rect width="7" height="5" x="14" y="3" rx="1" />
  <rect width="7" height="9" x="14" y="12" rx="1" />
  <rect width="7" height="5" x="3" y="16" rx="1" />
</svg>
`,grid:`
<svg
  class="lucide lucide-layout-grid"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="7" height="7" x="3" y="3" rx="1" />
  <rect width="7" height="7" x="14" y="3" rx="1" />
  <rect width="7" height="7" x="14" y="14" rx="1" />
  <rect width="7" height="7" x="3" y="14" rx="1" />
</svg>
`,leaf:`
<svg
  class="lucide lucide-leaf"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 20a10 10 0 0010-10 25.9 25.9 0 00-1.04-7.281 1 1 0 00-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0011 20" />
  <path d="M2 21a5 5 0 012.911-4.544C7.613 15.212 8.351 15.24 11 13" />
</svg>
`,idea:`
<svg
  class="lucide lucide-lightbulb"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
  <path d="M9 18h6" />
  <path d="M10 22h4" />
</svg>
`,link:`
<svg
  class="lucide lucide-link"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
</svg>
`,list:`
<svg
  class="lucide lucide-list"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 5h.01" />
  <path d="M3 12h.01" />
  <path d="M3 19h.01" />
  <path d="M8 5h13" />
  <path d="M8 12h13" />
  <path d="M8 19h13" />
</svg>
`,"list-ordered":`
<svg
  class="lucide lucide-list-ordered"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 5h10" />
  <path d="M11 12h10" />
  <path d="M11 19h10" />
  <path d="M4 4h1v5" />
  <path d="M4 9h2" />
  <path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02" />
</svg>
`,login:`
<svg
  class="lucide lucide-log-in"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m10 17 5-5-5-5" />
  <path d="M15 12H3" />
  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
</svg>
`,logout:`
<svg
  class="lucide lucide-log-out"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 17 5-5-5-5" />
  <path d="M21 12H9" />
  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
</svg>
`,mail:`
<svg
  class="lucide lucide-mail"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
  <rect x="2" y="4" width="20" height="16" rx="2" />
</svg>
`,map:`
<svg
  class="lucide lucide-map"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" />
  <path d="M15 5.764v15" />
  <path d="M9 3.236v15" />
</svg>
`,pin:`
<svg
  class="lucide lucide-map-pin"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
  <circle cx="12" cy="10" r="3" />
</svg>
`,megaphone:`
<svg
  class="lucide lucide-megaphone"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
  <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" />
  <path d="M8 6v8" />
</svg>
`,menu:`
<svg
  class="lucide lucide-menu"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M4 5h16" />
  <path d="M4 12h16" />
  <path d="M4 19h16" />
</svg>
`,chat:`
<svg
  class="lucide lucide-message-circle"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />
</svg>
`,mic:`
<svg
  class="lucide lucide-mic"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 19v3" />
  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
  <rect x="9" y="2" width="6" height="13" rx="3" />
</svg>
`,microscope:`
<svg
  class="lucide lucide-microscope"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 18h8" />
  <path d="M3 22h18" />
  <path d="M14 22a7 7 0 1 0 0-14h-1" />
  <path d="M9 14h2" />
  <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
  <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
</svg>
`,minus:`
<svg
  class="lucide lucide-minus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
</svg>
`,mountain:`
<svg
  class="lucide lucide-mountain"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
</svg>
`,newspaper:`
<svg
  class="lucide lucide-newspaper"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 18h-5" />
  <path d="M18 14h-8" />
  <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" />
  <rect width="8" height="4" x="10" y="6" rx="1" />
</svg>
`,palette:`
<svg
  class="lucide lucide-palette"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
  <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
  <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
  <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
  <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
</svg>
`,attach:`
<svg
  class="lucide lucide-paperclip"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" />
</svg>
`,edit:`
<svg
  class="lucide lucide-pencil"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
  <path d="m15 5 4 4" />
</svg>
`,phone:`
<svg
  class="lucide lucide-phone"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
</svg>
`,play:`
<svg
  class="lucide lucide-play"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
</svg>
`,plus:`
<svg
  class="lucide lucide-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="M12 5v14" />
</svg>
`,power:`
<svg
  class="lucide lucide-power"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 2v10" />
  <path d="M18.4 6.6a9 9 0 1 1-12.77.04" />
</svg>
`,print:`
<svg
  class="lucide lucide-printer"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
  <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" />
  <rect x="6" y="14" width="12" height="8" rx="1" />
</svg>
`,puzzle:`
<svg
  class="lucide lucide-puzzle"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z" />
</svg>
`,quote:`
<svg
  class="lucide lucide-quote"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" />
  <path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" />
</svg>
`,refresh:`
<svg
  class="lucide lucide-refresh-cw"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
  <path d="M21 3v5h-5" />
  <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
  <path d="M8 16H3v5" />
</svg>
`,"clear-format":`
<svg
  class="lucide lucide-remove-formatting"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M4 7V4h16v3" />
  <path d="M5 20h6" />
  <path d="M13 4 8 20" />
  <path d="m15 15 5 5" />
  <path d="m20 15-5 5" />
</svg>
`,rocket:`
<svg
  class="lucide lucide-rocket"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09" />
  <path d="M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z" />
  <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05" />
</svg>
`,rows:`
<svg
  class="lucide lucide-rows-3"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M21 9H3" />
  <path d="M21 15H3" />
</svg>
`,save:`
<svg
  class="lucide lucide-save"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
  <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
  <path d="M7 3v4a1 1 0 0 0 1 1h7" />
</svg>
`,scale:`
<svg
  class="lucide lucide-scale"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 3v18" />
  <path d="m19 8 3 8a5 5 0 0 1-6 0zV7" />
  <path d="M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1" />
  <path d="m5 8 3 8a5 5 0 0 1-6 0zV7" />
  <path d="M7 21h10" />
</svg>
`,search:`
<svg
  class="lucide lucide-search"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m21 21-4.34-4.34" />
  <circle cx="11" cy="11" r="8" />
</svg>
`,send:`
<svg
  class="lucide lucide-send"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
  <path d="m21.854 2.147-10.94 10.939" />
</svg>
`,"send-h":`
<svg
  class="lucide lucide-send-horizontal"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z" />
  <path d="M6 12h16" />
</svg>
`,settings:`
<svg
  class="lucide lucide-settings"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
  <circle cx="12" cy="12" r="3" />
</svg>
`,share:`
<svg
  class="lucide lucide-share-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="18" cy="5" r="3" />
  <circle cx="6" cy="12" r="3" />
  <circle cx="18" cy="19" r="3" />
  <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
  <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
</svg>
`,shield:`
<svg
  class="lucide lucide-shield-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
  <path d="m9 12 2 2 4-4" />
</svg>
`,phone2:`
<svg
  class="lucide lucide-smartphone"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
  <path d="M12 18h.01" />
</svg>
`,sparkles:`
<svg
  class="lucide lucide-sparkles"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
  <path d="M20 2v4" />
  <path d="M22 4h-4" />
  <circle cx="4" cy="20" r="2" />
</svg>
`,sprout:`
<svg
  class="lucide lucide-sprout"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3" />
  <path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4" />
  <path d="M5 21h14" />
</svg>
`,square:`
<svg
  class="lucide lucide-square"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
</svg>
`,star:`
<svg
  class="lucide lucide-star"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
</svg>
`,table:`
<svg
  class="lucide lucide-table"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 3v18" />
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M3 9h18" />
  <path d="M3 15h18" />
</svg>
`,target:`
<svg
  class="lucide lucide-target"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <circle cx="12" cy="12" r="6" />
  <circle cx="12" cy="12" r="2" />
</svg>
`,trash:`
<svg
  class="lucide lucide-trash"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 11v6" />
  <path d="M14 11v6" />
  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
  <path d="M3 6h18" />
  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
</svg>
`,tree:`
<svg
  class="lucide lucide-tree-deciduous"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z" />
  <path d="M12 19v3" />
</svg>
`,trees:`
<svg
  class="lucide lucide-trees"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z" />
  <path d="M7 16v6" />
  <path d="M13 19v3" />
  <path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5" />
</svg>
`,type:`
<svg
  class="lucide lucide-type"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 4v16" />
  <path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" />
  <path d="M9 20h6" />
</svg>
`,underline:`
<svg
  class="lucide lucide-underline"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 4v6a6 6 0 0 0 12 0V4" />
  <line x1="4" x2="20" y1="20" y2="20" />
</svg>
`,undo:`
<svg
  class="lucide lucide-undo-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M9 14 4 9l5-5" />
  <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
</svg>
`,upload:`
<svg
  class="lucide lucide-upload"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 3v12" />
  <path d="m17 8-5-5-5 5" />
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
</svg>
`,"user-check":`
<svg
  class="lucide lucide-user-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 11 2 2 4-4" />
  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
  <circle cx="9" cy="7" r="4" />
</svg>
`,users:`
<svg
  class="lucide lucide-users"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
  <path d="M16 3.128a4 4 0 0 1 0 7.744" />
  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
  <circle cx="9" cy="7" r="4" />
</svg>
`,video:`
<svg
  class="lucide lucide-video"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
  <rect x="2" y="6" width="14" height="12" rx="2" />
</svg>
`,x:`
<svg
  class="lucide lucide-x"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M18 6 6 18" />
  <path d="m6 6 12 12" />
</svg>
`,"eye-off":`
<svg
  class="lucide lucide-eye-off"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
  <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
  <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
  <path d="m2 2 20 20" />
</svg>
`,"align-left":`
<svg
  class="lucide lucide-text-align-start"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21 5H3" />
  <path d="M15 12H3" />
  <path d="M17 19H3" />
</svg>
`,"align-center":`
<svg
  class="lucide lucide-text-align-center"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21 5H3" />
  <path d="M17 12H7" />
  <path d="M19 19H5" />
</svg>
`,"align-right":`
<svg
  class="lucide lucide-text-align-end"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21 5H3" />
  <path d="M21 12H9" />
  <path d="M21 19H7" />
</svg>
`,h3:`
<svg
  class="lucide lucide-heading-3"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M4 12h8" />
  <path d="M4 18V6" />
  <path d="M12 18V6" />
  <path d="M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2" />
  <path d="M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2" />
</svg>
`,bold:`
<svg
  class="lucide lucide-letter-b"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 12h9a4 4 0 010 8H7a1 1 0 01-1-1V5a1 1 0 011-1h7a4 4 0 010 8" />
</svg>
`,strike:`
<svg
  class="lucide lucide-strikethrough"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 4H9a3 3 0 0 0-2.83 4" />
  <path d="M14 12a4 4 0 0 1 0 8H6" />
  <line x1="4" x2="20" y1="12" y2="12" />
</svg>
`,banner:`
<svg
  class="lucide lucide-panel-top"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M3 9h18" />
</svg>
`,divider:`
<svg
  class="lucide lucide-separator-horizontal"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 16-4 4-4-4" />
  <path d="M3 12h18" />
  <path d="m8 8 4-4 4 4" />
</svg>
`,archive:`
<svg
  class="lucide lucide-file-archive"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v11.5" />
  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
  <path d="M8 12v-1" />
  <path d="M8 18v-2" />
  <path d="M8 7V6" />
  <circle cx="8" cy="20" r="2" />
</svg>
`,slides:`
<svg
  class="lucide lucide-presentation"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 3h20" />
  <path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3" />
  <path d="m7 21 5-5 5 5" />
</svg>
`,template:`
<svg
  class="lucide lucide-layout-template"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="7" x="3" y="3" rx="1" />
  <rect width="9" height="7" x="3" y="14" rx="1" />
  <rect width="5" height="7" x="16" y="14" rx="1" />
</svg>
`,layout:`
<svg
  class="lucide lucide-panels-top-left"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M3 9h18" />
  <path d="M9 21V9" />
</svg>
`,badge:`
<svg
  class="lucide lucide-badge-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
  <path d="m16 9-5.5 5.5L8 12" />
</svg>
`,pine:`
<svg
  class="lucide lucide-tree-pine"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z" />
  <path d="M12 22v-3" />
</svg>
`,water:`
<svg
  class="lucide lucide-droplets"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z" />
  <path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97" />
</svg>
`,"calendar-days":`
<svg
  class="lucide lucide-calendar-days"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 2v3" />
  <path d="M16 2v3" />
  <rect x="3" y="3" width="18" height="18" rx="2" />
  <path d="M3 9h18" />
  <path d="M8 13h.01" />
  <path d="M12 13h.01" />
  <path d="M16 13h.01" />
  <path d="M8 17h.01" />
  <path d="M12 17h.01" />
  <path d="M16 17h.01" />
</svg>
`,"arrow-up-right":`
<svg
  class="lucide lucide-arrow-up-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M7 7h10v10" />
  <path d="M7 17 17 7" />
</svg>
`,"msg-text":`
<svg
  class="lucide lucide-message-square-text"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />
  <path d="M7 11h10" />
  <path d="M7 15h6" />
  <path d="M7 7h8" />
</svg>
`,brush:`
<svg
  class="lucide lucide-paintbrush"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m14.622 17.897-10.68-2.913" />
  <path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z" />
  <path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15" />
</svg>
`,para:`
<svg
  class="lucide lucide-pilcrow"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13 4v16" />
  <path d="M17 4v16" />
  <path d="M19 4H9.5a4.5 4.5 0 0 0 0 9H13" />
</svg>
`,pie:`
<svg
  class="lucide lucide-chart-pie"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z" />
  <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
</svg>
`,line:`
<svg
  class="lucide lucide-chart-line"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 3v16a2 2 0 0 0 2 2h16" />
  <path d="m19 9-5 5-4-4-3 3" />
</svg>
`,trend:`
<svg
  class="lucide lucide-trending-up"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 7h6v6" />
  <path d="m22 7-8.5 8.5-5-5L2 17" />
</svg>
`,"wifi-off":`
<svg
  class="lucide lucide-wifi-off"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 20h.01" />
  <path d="M8.5 16.429a5 5 0 0 1 7 0" />
  <path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
  <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
  <path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
  <path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
  <path d="m2 2 20 20" />
</svg>
`,duplicate:`
<svg
  class="lucide lucide-copy-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <line x1="15" x2="15" y1="12" y2="18" />
  <line x1="12" x2="18" y1="15" y2="15" />
  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
</svg>
`,user:`
<svg
  class="lucide lucide-circle-user"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <circle cx="12" cy="10" r="3" />
  <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
</svg>
`,redo:`
<svg
  class="lucide lucide-redo-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m15 14 5-5-5-5" />
  <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13" />
</svg>
`,expand:`
<svg
  class="lucide lucide-expand"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m15 15 6 6" />
  <path d="m15 9 6-6" />
  <path d="M21 16v5h-5" />
  <path d="M21 8V3h-5" />
  <path d="M3 16v5h5" />
  <path d="m3 21 6-6" />
  <path d="M3 8V3h5" />
  <path d="M9 9 3 3" />
</svg>
`,shuffle:`
<svg
  class="lucide lucide-shuffle"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m18 14 4 4-4 4" />
  <path d="m18 2 4 4-4 4" />
  <path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22" />
  <path d="M2 6h1.972a4 4 0 0 1 3.6 2.2" />
  <path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" />
</svg>
`,dice:`
<svg
  class="lucide lucide-dices"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="12" height="12" x="2" y="10" rx="2" ry="2" />
  <path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6" />
  <path d="M6 18h.01" />
  <path d="M10 14h.01" />
  <path d="M15 6h.01" />
  <path d="M18 9h.01" />
</svg>
`,trophy:`
<svg
  class="lucide lucide-trophy"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2" />
  <path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2" />
  <path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3" />
  <path d="M4 22h16" />
  <path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z" />
  <path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3" />
</svg>
`,filter:`
<svg
  class="lucide lucide-funnel"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z" />
</svg>
`,sun:`
<svg
  class="lucide lucide-sun"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="4" />
  <path d="M12 2v2" />
  <path d="M12 20v2" />
  <path d="m4.93 4.93 1.41 1.41" />
  <path d="m17.66 17.66 1.41 1.41" />
  <path d="M2 12h2" />
  <path d="M20 12h2" />
  <path d="m6.34 17.66-1.41 1.41" />
  <path d="m19.07 4.93-1.41 1.41" />
</svg>
`,moon:`
<svg
  class="lucide lucide-moon"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
</svg>
`,languages:`
<svg
  class="lucide lucide-languages"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m5 8 6 6" />
  <path d="m4 14 6-6 2-3" />
  <path d="M2 5h12" />
  <path d="M7 2h1" />
  <path d="m22 22-5-10-5 10" />
  <path d="M14 18h6" />
</svg>
`,history:`
<svg
  class="lucide lucide-rotate-ccw-clock"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
  <path d="M3 3v5h5" />
  <path d="M12 7v5l4 2" />
</svg>
`};var QR={};var uE=class e{san=h(Pp);name=Nn.required();size=Nn(null);stroke=Nn(2);dim=Nt(()=>{let t=this.size();return t==null?`1.15em`:typeof t==`number`?`${t}px`:t});svg=Nt(()=>{let t=this.name();return QR[t]??=this.san.bypassSecurityTrustHtml((jm[t]||jm.square).replace(/\s(width|height)="24"/g,``))});static ɵfac=function(n){return new(n||e)};static ɵcmp=Ri({type:e,selectors:[[`app-icon`]],hostAttrs:[`aria-hidden`,`true`,1,`app-icon`],hostVars:7,hostBindings:function(n,r){n&2&&(vl(`innerHTML`,r.svg(),vf),xl(`width`,r.dim())(`height`,r.dim())(`--%NS%sw`,r.stroke()))},inputs:{name:[1,`name`],size:[1,`size`],stroke:[1,`stroke`]},decls:0,vars:0,template:function(n,r){},styles:[`[_nghost-%COMP%]{display:inline-flex;flex:none;vertical-align:-.18em;line-height:0}[_nghost-%COMP%]     svg{width:100%;height:100%;stroke-width:var(--%NS%sw, 2)}`]})};Object.keys(jm);export{Ri as $,lA as $t,Kf as A,u1 as An,e_ as At,Nt as B,wl as Bn,he as Bt,Ja as C,so as Cn,aE as Ct,K3 as D,tn as Dn,bi as Dt,K1 as E,tN as En,b as Et,N as F,un as Fn,ey as Ft,Pn as G,yD as Gn,jD as Gt,Os as H,xe as Hn,ie as Ht,ND as I,v as In,gD as It,QT as J,z1 as Jn,ji as Jt,Pp as K,yl as Kn,jR as Kt,Na as L,vf as Ln,gl as Lt,MD as M,uC as Mn,ep as Mt,Mn as N,uE as Nn,et as Nt,KR as O,tp as On,c1 as Ot,Mw as P,ud as Pn,ex as Pt,Ra as Q,l1 as Qt,Nn as R,vl as Rn,h as Rt,J1 as S,sn as Sn,ZT as St,Jw as T,t8 as Tn,az as Tt,P as U,xl as Un,iz as Ut,O as V,xD as Vn,hn as Vt,PM as W,y as Wn,j1 as Wt,Qs as X,zl as Xn,kM as Xt,Qf as Y,zD as Yn,jr as Yt,R1 as Z,ki as Zt,Ge as _,qT as _n,YR as _t,B1 as a,lz as an,Tp as at,ID as b,sA as bn,Z1 as bt,Cr as c,ml as cn,UD as ct,De as d,nt as dn,W$ as dt,lE as en,Rt as et,ED as f,oe as fn,W1 as ft,G1 as g,q1 as gn,Y as gt,G as h,pn as hn,X3 as ht,An as i,lt as in,Tn as it,LE as j,uA as jn,ee as jt,KT as k,ty as kn,e8 as kt,D1 as l,nN as ln,VD as lt,FE as m,pl as mn,X1 as mt,$R as n,ln as nn,TD as nt,BD as o,m as on,Tt as ot,FD as p,oz as pn,WT as pt,Q3 as q,yu as qn,je as qt,AA as r,lo as rn,TT as rt,CS as s,mD as sn,U1 as st,$I as t,le as tn,S as tt,DD as u,np as un,W as ut,HD as v,qb as vn,YT as vt,Ju as w,sz as wn,at as wt,Ie as x,sh as xn,ZR as xt,HR as y,r1 as yn,Yf as yt,Nr as z,vr as zn,hE as zt};