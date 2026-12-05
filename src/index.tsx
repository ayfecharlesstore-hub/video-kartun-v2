import React from "react";
import { Composition, registerRoot } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { TehShort, TEH_FRAMES } from "./videos/teh/Teh";
import { JamShort, JAM_FRAMES } from "./videos/jam/Jam";
import { PayungShort, PAYUNG_FRAMES } from "./videos/payung/Payung";
import { SandalShort, SANDAL_FRAMES } from "./videos/sandal/Sandal";
import { DesaTest, DESA_FRAMES } from "./videos/desa/Desa";
import { SandalShort as Sandal3DShort, SANDAL_FRAMES as S3D_FRAMES } from "./videos/sandal3d/Sandal";
import { DesaSandal, DESA2_FRAMES } from "./videos/desa2/Desa";
import { BapakShort, BAPAK_FRAMES } from "./videos/bapak/Bapak";
import { OjekShort, OJEK_FRAMES } from "./videos/ojek/Ojek";
import { TiangShort, TIANG_FRAMES } from "./videos/tiang/Tiang";
import { Captions, Word } from "./captions/Captions";

const Demo: React.FC<{ words: Word[] }> = ({ words }) => (<><BridgeShort /><Captions words={words} /></>);

/** kata penting yang tetap disorot di caption */
const KEY = /^(kursi|dua|gelas|ayah|teh|pergi)/i;
const Teh: React.FC<{ words: Word[] }> = ({ words }) => (<><TehShort /><Captions words={words.map((w) => ({ ...w, key: KEY.test(w.w) }))} /></>);

const KEYJ = /^(jam|telat|sejam|melarang|dina|kakak|satu|ibu|bapak|rusak|panik)/i;
const Jam: React.FC<{ words: Word[] }> = ({ words }) => (<><JamShort /><Captions words={words.map((w) => ({ ...w, key: KEYJ.test(w.w) }))} /></>);

const KEYP = /^(payung|hijau|nenek|kakek|berdua|dibuka|terbuka|basah|klik|rusak)/i;
const Payung: React.FC<{ words: Word[] }> = ({ words }) => (<><PayungShort /><Captions words={words.map((w) => ({ ...w, key: KEYP.test(w.w) }))} /></>);

const KEYS = /^(sandal|jepit|kiri|kanan|hijau|bengkel|lastri|tambal|rak|darto|dua)/i;
const Sandal3D: React.FC<{ words: Word[] }> = ({ words }) => (<><Sandal3DShort /><Captions words={words.map((w) => ({ ...w, key: KEYS.test(w.w) }))} /></>);
const Sandal: React.FC<{ words: Word[] }> = ({ words }) => (<><SandalShort /><Captions words={words.map((w) => ({ ...w, key: KEYS.test(w.w) }))} /></>);

const DesaSandalClip: React.FC<{ words: Word[] }> = ({ words }) => (<><DesaSandal /><Captions words={words.map((w) => ({ ...w, key: KEYS.test(w.w) }))} /></>);

const KEYB = /^(bapak|abang|malu|kuli|karung|kuat|bapakku|debu|lama)/i;
const Bapak: React.FC<{ words: Word[] }> = ({ words }) => (<><BapakShort /><Captions words={words.map((w) => ({ ...w, key: KEYB.test(w.w.replace(/^"/, "")) }))} /></>);

const KEYO = /^(ibu|ibuku|ibumu|malam|ojek|tahu|sekolahmu|kedelai|bau|jaketnya|tidur)/i;
const Ojek: React.FC<{ words: Word[] }> = ({ words }) => (<><OjekShort /><Captions words={words.map((w) => ({ ...w, key: KEYO.test(w.w.replace(/^"/, "")) }))} /></>);

const KEYT = /^(kakek|tiang|listrik|maaf|pikun|ember|besi|pohon|jambu|nenek|gelap|ditebang|menebang|lampu|tunas)/i;
const Tiang: React.FC<{ words: Word[] }> = ({ words }) => (<><TiangShort /><Captions words={words.map((w) => ({ ...w, key: KEYT.test(w.w.replace(/^"/, "")) }))} /></>);

const Root: React.FC = () => (
  <>
    <Composition id="TiangShort" component={Tiang} defaultProps={{ words: [] as Word[] }} durationInFrames={TIANG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="OjekShort" component={Ojek} defaultProps={{ words: [] as Word[] }} durationInFrames={OJEK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BapakShort" component={Bapak} defaultProps={{ words: [] as Word[] }} durationInFrames={BAPAK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DesaSandal" component={DesaSandalClip} defaultProps={{ words: [] as Word[] }} durationInFrames={DESA2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Sandal3DClip" component={Sandal3D} defaultProps={{ words: [] as Word[] }} durationInFrames={450} fps={30} width={1080} height={1920} />
    <Composition id="DesaTest" component={DesaTest} durationInFrames={DESA_FRAMES} fps={30} width={1280} height={720} />
    <Composition id="Sandal3D" component={Sandal3D} defaultProps={{ words: [] as Word[] }} durationInFrames={S3D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SandalShort" component={Sandal} defaultProps={{ words: [] as Word[] }} durationInFrames={SANDAL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PayungShort" component={Payung} defaultProps={{ words: [] as Word[] }} durationInFrames={PAYUNG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="JamShort" component={Jam} defaultProps={{ words: [] as Word[] }} durationInFrames={JAM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TehShort" component={Teh} defaultProps={{ words: [] as Word[] }} durationInFrames={TEH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={Demo} defaultProps={{ words: [] as Word[] }} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
