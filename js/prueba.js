import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE || 'http://127.0.0.1:5500';
const VUS = Number(__ENV.VUS || 10);

export const options = {
  stages: [
    { duration: '30s', target: VUS },
    { duration: '1m',  target: VUS },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['avg<3000', 'p(95)<5000'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const paginas = ['/index.html', '/categorias.html', '/carrito.html', '/pedido.html', '/login.html', '/perfil.html'];
  for (const p of paginas) {
    const r = http.get(BASE + p);
    check(r, { 'respuesta 200': (x) => x.status === 200 });
    sleep(1);
  }
}