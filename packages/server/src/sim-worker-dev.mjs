// Node 22 の一部では --import tsx だけではワーカースレッドに読み込み処理が入らない。
// 手元で .ts を直接動かすときだけ、このスレッドで登録してから計算を受け付ける。
import { register } from 'tsx/esm/api';

register();
await import('./sim-worker.ts');
