import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { GiftAdminDto, GiftDetailDto, GiftInput, GiftListResponse, OpenDto } from "../../../../shared/api-types";
import { GIFT_TYPE_META, GIFT_TYPES, LUCK_DEFAULT_TEXT, parseCodeList, WISH_DEFAULT_TEXT, type GiftType } from "../../../../shared/gift-types";
import { vnDateKey } from "../../../../shared/calendar";
import { GiftCard, GiftTypeBadge, isPlayableAudio } from "../../components/gift";
import { Icon } from "../../components/icons";
import { Badge, Banner, Button, cx, Dialog, EmptyState, IconButton, SegmentedControl, SelectField, Skeleton, Spinner, TextArea, TextField } from "../../components/ui";
import { api, errorFields, errorMessage } from "../../lib/api";
import { qk } from "../../lib/queries";
import { useToast } from "../../lib/toast";
import { Card, FilterTabs, PageHeader, SearchBox, Td, Th } from "./layout";

function StatusBadge({ s }: { s: GiftAdminDto["effectiveStatus"] }) {
  if (s === "hidden") return <Badge icon="eye-off" className="bg-[#ECEFF3] text-muted-600">Đã ẩn</Badge>;
  if (s === "out") return <Badge icon="warn" className="bg-[#FFF1D2] text-[#7A5410]">Hết</Badge>;
  return <Badge icon="eye" className="bg-[#E6F4EA] text-success-700">Đang hiện</Badge>;
}

function Percent({ v }: { v: number | null }) {
  if (v == null) return <span className="text-muted-600">—</span>;
  return (
    <span className="flex items-center gap-2">
      <span className="w-12 tabular-nums">≈ {v}%</span>
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-chip">
        <span className="block h-full rounded-full bg-noel-700" style={{ width: `${Math.min(100, v)}%` }} />
      </span>
    </span>
  );
}

const qty = (g: GiftAdminDto) => (g.quantityLimit == null ? `${g.issuedCount} / Không giới hạn` : `${g.issuedCount} / ${g.remaining}`);

/** SCR-008 Kho quà online */
export function GiftsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const list = useQuery({ queryKey: qk.gifts, queryFn: () => api<GiftListResponse>("/api/admin/gifts") });
  const [tab, setTab] = useState<"all" | "visible" | "hidden" | "out">("all");
  const [q, setQ] = useState("");
  const [del, setDel] = useState<GiftAdminDto | null>(null);
  const [busy, setBusy] = useState(false);

  const gifts = list.data?.gifts ?? [];
  const counts = {
    all: gifts.length,
    visible: gifts.filter((g) => g.effectiveStatus === "visible").length,
    hidden: gifts.filter((g) => g.effectiveStatus === "hidden").length,
    out: gifts.filter((g) => g.effectiveStatus === "out").length,
  };
  const shown = gifts.filter((g) => (tab === "all" || g.effectiveStatus === tab) && g.title.toLowerCase().includes(q.trim().toLowerCase()));

  const refresh = () => {
    qc.invalidateQueries({ queryKey: qk.gifts });
    qc.invalidateQueries({ queryKey: qk.calendar });
  };

  const toggle = async (g: GiftAdminDto) => {
    const status = g.status === "hidden" ? "visible" : "hidden";
    try {
      await api(`/api/admin/gifts/${g.id}/status`, { json: { status } });
      toast(status === "hidden" ? `Đã ẩn “${g.title}”` : `Đã hiện “${g.title}”`, { icon: "check" });
      refresh();
    } catch (e) {
      toast(errorMessage(e), { icon: "warn" });
    }
  };

  const doDelete = async () => {
    if (!del) return;
    setBusy(true);
    try {
      await api(`/api/admin/gifts/${del.id}`, { method: "DELETE" });
      toast(`Đã xóa “${del.title}”`, { icon: "check" });
      setDel(null);
      refresh();
    } catch (e) {
      toast(errorMessage(e), { icon: "warn" });
    } finally {
      setBusy(false);
    }
  };

  const actions = (g: GiftAdminDto) => (
    <div className="flex items-center gap-1">
      <Link to={`/admin/gifts/${g.id}`} aria-label={`Sửa ${g.title}`} title="Sửa" className="flex size-10 items-center justify-center rounded-xl text-noel-700 hover:bg-chip">
        <Icon name="edit" />
      </Link>
      <IconButton icon={g.status === "hidden" ? "eye" : "eye-off"} label={g.status === "hidden" ? `Hiện ${g.title}` : `Ẩn ${g.title}`} onClick={() => toggle(g)} className="size-10" />
      <span title={g.issuedCount > 0 ? "Đã có người trúng – chỉ ẩn được" : "Xóa"}>
        <IconButton icon="trash" label={`Xóa ${g.title}`} disabled={g.issuedCount > 0} onClick={() => setDel(g)} className="size-10 text-error-700 hover:bg-[#FBE9EA]" />
      </span>
    </div>
  );

  return (
    <>
      <PageHeader
        title="Kho quà online"
        desc={list.data ? `${gifts.length} quà · ${list.data.visibleInRandom} đang hiện trong random` : " "}
        action={
          <Link to="/admin/gifts/new" className="inline-flex h-11 items-center justify-center gap-2 rounded-[14px] bg-red-500 px-5 font-bold text-white shadow-press-red hover:brightness-110">
            <Icon name="plus" />
            Thêm quà
          </Link>
        }
      />
      {list.data?.stockEmpty && gifts.length > 0 && (
        <Banner tone="warn" className="mb-4">
          Kho quà đã hết – mọi người đang nhận “Chúc may mắn lần sau”.
        </Banner>
      )}
      {list.isError && (
        <Banner tone="error" className="mb-4" action={{ label: "Thử lại", onClick: () => list.refetch() }}>
          Không tải được kho quà.
        </Banner>
      )}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterTabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "all", label: "Tất cả", count: counts.all },
            { value: "visible", label: "Đang hiện", count: counts.visible },
            { value: "hidden", label: "Đã ẩn", count: counts.hidden },
            { value: "out", label: "Hết", count: counts.out },
          ]}
        />
        <SearchBox value={q} onChange={setQ} placeholder="Tìm theo tiêu đề" />
      </div>

      {list.isLoading ? (
        <Card className="flex flex-col gap-3 p-4">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-12 text-ink-900" />
          ))}
        </Card>
      ) : gifts.length === 0 ? (
        <Card>
          <EmptyState
            title="Chưa có quà nào"
            action={
              <Link to="/admin/gifts/new" className="inline-flex h-11 items-center gap-2 rounded-[14px] bg-red-500 px-5 font-bold text-white">
                <Icon name="plus" />
                Thêm quà đầu tiên
              </Link>
            }
          >
            Thêm quà online để mọi người mở trên Lịch mỗi ngày.
          </EmptyState>
        </Card>
      ) : (
        <>
          {/* Bảng – từ 768px */}
          <Card className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-[#E3EAF3]">
                <tr>
                  <Th>Loại</Th>
                  <Th>Tiêu đề</Th>
                  <Th>Đã phát / Còn lại</Th>
                  <Th className="hidden xl:table-cell">Trọng số</Th>
                  <Th>% ước tính</Th>
                  <Th>Trạng thái</Th>
                  <Th className="text-right">Hành động</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {shown.map((g) => (
                  <tr key={g.id} className="h-16">
                    <Td>
                      <GiftTypeBadge type={g.type} />
                    </Td>
                    <Td className="max-w-[280px] font-semibold">
                      <span className="line-clamp-2">{g.title}</span>
                      {g.memberWish && <MemberWishTag name={g.giverName} />}
                      {g.delivery && <span className="block text-xs font-normal text-muted-600">{g.delivery === "code" ? "Hiện mã trên web" : "Trao tận tay"}</span>}
                    </Td>
                    <Td className="whitespace-nowrap tabular-nums">{qty(g)}</Td>
                    <Td className="hidden tabular-nums xl:table-cell">{g.weight}</Td>
                    <Td>
                      <Percent v={g.estimatedPercent} />
                    </Td>
                    <Td>
                      <StatusBadge s={g.effectiveStatus} />
                    </Td>
                    <Td className="flex justify-end">{actions(g)}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length === 0 && <p className="p-6 text-center text-muted-600">Không có quà phù hợp.</p>}
          </Card>
          {/* Thẻ – dưới 768px */}
          <ul className="flex flex-col gap-3 md:hidden">
            {shown.map((g) => (
              <li key={g.id}>
                <Card className="flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <GiftTypeBadge type={g.type} />
                    <StatusBadge s={g.effectiveStatus} />
                  </div>
                  <p className="font-bold">{g.title}</p>
                  {g.memberWish && <MemberWishTag name={g.giverName} />}
                  <p className="text-sm text-muted-600">
                    Đã phát / còn lại: {qty(g)} · trọng số {g.weight}
                    {g.estimatedPercent != null && ` · ≈ ${g.estimatedPercent}%`}
                  </p>
                  <div className="-mb-2 flex justify-end">{actions(g)}</div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4 flex items-start gap-2 text-sm text-muted-600">
        <Icon name="info" className="mt-0.5 size-4 shrink-0" />% ước tính = trọng số của quà ÷ tổng trọng số các quà đang hiện và còn số lượng (BR-017). Thẻ “Làm theo ý mình” bị loại với người đã có thẻ.
      </p>

      <Dialog
        open={!!del}
        onClose={() => setDel(null)}
        title="Xóa quà?"
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setDel(null)}>
              Hủy
            </Button>
            <Button variant="danger" size="md" onClick={doDelete} loading={busy}>
              Xóa quà
            </Button>
          </>
        }
      >
        <p className="text-[15px]">
          Xóa vĩnh viễn “<strong>{del?.title}</strong>”. Quà chưa có ai trúng nên có thể xóa; thao tác này không hoàn tác được.
        </p>
      </Dialog>
    </>
  );
}

const EMPTY: GiftInput = {
  type: "joke",
  title: "",
  content: "",
  solution: "",
  url: null,
  imagePath: null,
  delivery: null,
  quantityMode: "unlimited",
  quantityLimit: null,
  weight: 1,
  status: "visible",
  newCodes: "",
};

/** SCR-009 Thêm / sửa quà */
export function GiftFormPage() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const nav = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const list = useQuery({ queryKey: qk.gifts, queryFn: () => api<GiftListResponse>("/api/admin/gifts") });
  const detail = useQuery({ queryKey: ["admin", "gift", id], queryFn: () => api<GiftDetailDto>(`/api/admin/gifts/${id}`), enabled: !isNew });
  const [f, setF] = useState<GiftInput>(EMPTY);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLInputElement>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  useEffect(() => {
    const d = detail.data;
    if (!d) return;
    setF({
      type: d.type,
      title: d.title,
      content: d.content,
      solution: d.solution,
      url: d.url,
      imagePath: d.imagePath,
      delivery: d.delivery,
      quantityMode: d.quantityLimit == null ? "unlimited" : "limited",
      quantityLimit: d.quantityLimit,
      weight: d.weight,
      status: d.status,
      newCodes: "",
    });
    setImageUrl(d.imageUrl);
  }, [detail.data]);

  const meta = GIFT_TYPE_META[f.type];
  const issued = detail.data?.issuedCount ?? 0;
  // CHG-029: thẻ ước do thành viên tặng – không sửa loại / tiêu đề / nội dung (BR-057)
  const memberWish = !!detail.data?.memberWish;
  const codeMode = meta.hasDelivery && f.delivery === "code";
  const existingCodes = detail.data?.codes ?? [];
  const parsed = useMemo(() => parseCodeList(f.newCodes), [f.newCodes]);
  const existingSet = useMemo(() => new Set(detail.data?.codesMasked ? [] : existingCodes.map((c) => c.code)), [detail.data, existingCodes]);
  const freshCodes = parsed.codes.filter((c) => !existingSet.has(c));
  const dupCount = parsed.duplicates + (parsed.codes.length - freshCodes.length);
  const totalCodes = existingCodes.length + freshCodes.length;

  // ≈ % ước tính khi gõ trọng số (BR-017)
  const estimate = useMemo(() => {
    if (!list.data) return null;
    const self = list.data.gifts.find((g) => g.id === id);
    const others = list.data.totalWeight - (self && self.estimatedPercent != null ? self.weight : 0);
    const remaining = codeMode ? totalCodes - issued : f.quantityMode === "limited" ? (f.quantityLimit ?? 0) - issued : 1;
    if (f.status !== "visible" || remaining <= 0 || !f.weight || f.weight < 1) return null;
    return Math.round((f.weight / (others + f.weight)) * 1000) / 10;
  }, [list.data, id, f, codeMode, totalCodes, issued]);

  const set = <K extends keyof GiftInput>(k: K, v: GiftInput[K]) => {
    setF((s) => ({ ...s, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  const changeType = (t: GiftType) => {
    setF((s) => ({
      ...s,
      type: t,
      title: !s.title || s.title === GIFT_TYPE_META[s.type].defaultTitle ? GIFT_TYPE_META[t].defaultTitle : s.title,
      delivery: GIFT_TYPE_META[t].hasDelivery ? s.delivery ?? "code" : null,
    }));
    setErrors({});
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.set("image", file);
    setUploading(true);
    try {
      const r = await api<{ imagePath: string; imageUrl: string }>("/api/admin/uploads/gift-image", { form: fd });
      set("imagePath", r.imagePath);
      setImageUrl(r.imageUrl);
    } catch (e) {
      setErrors((x) => ({ ...x, imagePath: errorFields(e).image ?? errorMessage(e) }));
    } finally {
      setUploading(false);
    }
  };

  const uploadAudio = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.set("audio", file);
    setUploadingAudio(true);
    try {
      const r = await api<{ url: string }>("/api/admin/uploads/gift-audio", { form: fd });
      set("url", r.url);
      setErrors((x) => ({ ...x, audio: "", url: "" }));
    } catch (e) {
      setErrors((x) => ({ ...x, audio: errorFields(e).audio ?? errorMessage(e) }));
    } finally {
      setUploadingAudio(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    const errs: Record<string, string> = {};
    if (!f.title.trim()) errs.title = "Hãy nhập tiêu đề.";
    if (meta.requires === "content" && !f.content.trim()) errs.content = `Quà “${meta.label}” cần có nội dung.`;
    if (meta.requires === "url" && !f.url?.trim()) errs.url = `Quà “${meta.label}” cần có URL.`;
    if (meta.requires === "image" && !f.imagePath) errs.imagePath = `Quà “${meta.label}” cần có ảnh.`;
    if (!codeMode && f.quantityMode === "limited") {
      if (f.quantityLimit == null || Number.isNaN(f.quantityLimit)) errs.quantityLimit = "Hãy nhập số lượng.";
      else if (f.quantityLimit < issued) errs.quantityLimit = `Đã phát ${issued} – số lượng không được nhỏ hơn ${issued}.`;
    }
    if (!f.weight || f.weight < 1) errs.weight = "Trọng số tối thiểu là 1.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const body = { ...f, url: f.url?.trim() || null };
      if (isNew) await api("/api/admin/gifts", { json: body });
      else await api(`/api/admin/gifts/${id}`, { method: "PUT", json: body });
      toast("Đã lưu quà – có trong random từ lần mở kế tiếp", { icon: "check" });
      qc.invalidateQueries({ queryKey: qk.gifts });
      qc.invalidateQueries({ queryKey: ["admin", "gift", id] });
      qc.invalidateQueries({ queryKey: qk.calendar });
      nav("/admin/gifts");
    } catch (err) {
      const fields = errorFields(err);
      setErrors(fields);
      setBanner(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const todayKey = vnDateKey(new Date());
  const previewOpen: OpenDto = {
    day: Number(todayKey.slice(8, 10)),
    date: todayKey,
    drawNo: 1,
    isBonus: false,
    drawsTotal: 1,
    openedAt: new Date().toISOString(),
    gift: {
      type: f.type,
      title: f.title || meta.defaultTitle,
      content: f.content || (f.type === "wish" ? WISH_DEFAULT_TEXT : f.type === "luck" ? LUCK_DEFAULT_TEXT : meta.requires === "content" ? "Nội dung sẽ hiện ở đây." : ""),
      url: f.url,
      imageUrl,
      delivery: meta.hasDelivery ? f.delivery : null,
      solution: f.type === "riddle" ? f.solution.trim() || null : null,
    },
    code: codeMode ? "XXXX-1234" : null,
    answer: f.type === "riddle" ? "(Câu trả lời của người chơi)" : null,
    answeredAt: null,
    answerEdited: false,
    answerLocked: false,
  };

  if (!isNew && detail.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="size-8 text-noel-700" />
      </div>
    );
  }
  if (!isNew && detail.isError) {
    return <Banner tone="error">Không tải được quà. {errorMessage(detail.error)}</Banner>;
  }

  return (
    <form onSubmit={submit} noValidate>
      <Link to="/admin/gifts" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-noel-700 hover:underline">
        <Icon name="back" className="size-4" /> Kho quà
      </Link>
      <PageHeader
        title={isNew ? "Thêm quà" : "Sửa quà"}
        action={
          <div className="hidden gap-3 md:flex">
            <Link to="/admin/gifts" className="inline-flex h-11 items-center rounded-[14px] border-2 border-noel-700 bg-white px-5 font-bold text-noel-700 hover:bg-chip">
              Hủy
            </Link>
            <Button type="submit" size="md" loading={saving} loadingText="Đang lưu…">
              Lưu quà
            </Button>
          </div>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="flex flex-col gap-5 p-5 md:p-7">
          {banner && <Banner tone="error">{banner}</Banner>}
          {memberWish && (
            <Banner tone="info">
              Thẻ ước do thành viên{detail.data?.giverName ? <> <b>{detail.data.giverName}</b></> : ""} tặng khi lên Premium. Nội dung tự sinh theo tên hiện tại của người tặng – không sửa được loại, tiêu đề, nội dung; vẫn chỉnh được trạng thái, số lượng, trọng số.
            </Banner>
          )}
          {issued > 0 && (
            <Banner tone="info">
              Đã có {issued} người trúng quà này. Người trúng giữ nội dung lúc trúng – thay đổi chỉ áp dụng cho các lần mở sau (BR-019). Không đổi được loại quà và cách trao.
            </Banner>
          )}
          <div className="grid gap-5 md:grid-cols-2">
            <SelectField
              label="Loại quà"
              value={f.type}
              disabled={issued > 0 || memberWish}
              onChange={(e) => changeType(e.target.value as GiftType)}
              options={GIFT_TYPES.map((t) => ({ value: t, label: GIFT_TYPE_META[t].label }))}
              error={errors.type}
            />
            <SegmentedControl
              label="Trạng thái"
              value={f.status}
              onChange={(v) => set("status", v)}
              options={[
                { value: "visible", label: "Đang hiện" },
                { value: "hidden", label: "Đã ẩn" },
              ]}
            />
          </div>
          <TextField label="Tiêu đề (hiển thị trên thẻ quà)" value={f.title} readOnly={memberWish} onChange={(e) => set("title", e.target.value)} error={errors.title} maxLength={80} />
          {(meta.requires === "url" || f.type === "link" || f.type === "song") && (
            <TextField
              label={f.type === "song" ? "URL bài hát (hoặc tải file nhạc bên dưới)" : "URL"}
              type={f.url?.startsWith("/uploads/") ? "text" : "url"}
              placeholder="https://…"
              value={f.url ?? ""}
              onChange={(e) => set("url", e.target.value)}
              error={errors.url}
            />
          )}
          {f.type === "song" && (
            <div className="flex flex-col gap-2">
              {f.url && isPlayableAudio(f.url) && <audio controls preload="none" src={f.url} className="w-full" />}
              <div>
                <Button type="button" variant="secondary" size="md" icon="music" loading={uploadingAudio} onClick={() => audioRef.current?.click()}>
                  {f.url?.startsWith("/uploads/") ? "Đổi file nhạc" : "Tải file nhạc lên"}
                </Button>
              </div>
              <input ref={audioRef} type="file" accept="audio/mpeg,audio/ogg,audio/mp4,audio/wav,.mp3,.ogg,.m4a,.wav" className="sr-only" onChange={(e) => uploadAudio(e.target.files?.[0])} />
              {errors.audio ? <p className="text-sm font-medium text-error-700">{errors.audio}</p> : <p className="text-sm text-muted-600">MP3, OGG, M4A hoặc WAV, tối đa 20 MB. Người chơi nghe ngay trên web.</p>}
            </div>
          )}
          {(f.type === "meme" || f.type === "present") && (
            <div className="flex flex-col gap-2">
              <span className="text-[15px] font-semibold">{f.type === "present" ? "Ảnh (không bắt buộc)" : "Ảnh"}</span>
              {imageUrl && <img src={imageUrl} alt="Ảnh quà" className="max-h-60 w-fit rounded-2xl border border-[#E3EAF3] object-contain" />}
              <div>
                <Button type="button" variant="secondary" size="md" icon="image" loading={uploading} onClick={() => fileRef.current?.click()}>
                  {imageUrl ? "Đổi ảnh" : "Chọn ảnh"}
                </Button>
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
              {errors.imagePath ? <p className="text-sm font-medium text-error-700">{errors.imagePath}</p> : <p className="text-sm text-muted-600">JPG, PNG, WebP hoặc GIF, tối đa 5 MB.</p>}
            </div>
          )}
          {!memberWish && <TextArea label={meta.contentLabel} value={f.content} onChange={(e) => set("content", e.target.value)} error={errors.content} maxLength={2000} />}
          {f.type === "riddle" && (
            <TextArea label="Đáp án (chỉ hiện cho người chơi sau khi họ trả lời)" value={f.solution} onChange={(e) => set("solution", e.target.value)} error={errors.solution} maxLength={500} />
          )}
          {meta.hasDelivery && (
            <SegmentedControl
              label="Cách trao"
              value={f.delivery}
              disabled={issued > 0}
              onChange={(v) => set("delivery", v)}
              options={[
                { value: "code", label: "Hiện mã trên web" },
                { value: "hand", label: "Trao tận tay" },
              ]}
            />
          )}
          {codeMode && (
            <div className="flex flex-col gap-2">
              {existingCodes.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[15px] font-semibold">Mã đã lưu ({existingCodes.length})</span>
                  <ul className="flex max-h-40 flex-wrap gap-2 overflow-y-auto rounded-input border border-[#E3EAF3] bg-snow-50 p-3">
                    {existingCodes.map((c) => (
                      <li key={c.id} className={cx("rounded-lg bg-white px-2 py-1 font-mono text-sm ring-1 ring-[#D5DFEB]", c.assigned && "text-muted-600 line-through")}>
                        {c.code}
                      </li>
                    ))}
                  </ul>
                  {detail.data?.codesMasked && <p className="text-xs text-muted-600">Admin chỉ thấy mã đã che (BR-022). Mã gạch ngang = đã cấp.</p>}
                </div>
              )}
              <TextArea
                label={existingCodes.length ? "Thêm mã mới (mỗi dòng 1 mã)" : "Danh sách mã (mỗi dòng 1 mã)"}
                className="font-mono"
                value={f.newCodes}
                onChange={(e) => set("newCodes", e.target.value)}
                counter={`${freshCodes.length} mã hợp lệ · ${dupCount} mã trùng`}
                helper="Số lượng = số mã chưa cấp. Muốn tăng số lượng thì nhập thêm mã."
              />
            </div>
          )}
          <div className="grid gap-5 md:grid-cols-2">
            {codeMode ? (
              <TextField label="Số lượng" readOnly value={`${Math.max(0, totalCodes - issued)} mã chưa cấp (tổng ${totalCodes})`} />
            ) : (
              <div className="flex flex-col gap-3">
                <SegmentedControl
                  label="Số lượng"
                  value={f.quantityMode}
                  onChange={(v) => set("quantityMode", v)}
                  options={[
                    { value: "unlimited", label: "Không giới hạn" },
                    { value: "limited", label: "Giới hạn" },
                  ]}
                />
                {f.quantityMode === "limited" && (
                  <TextField
                    label="Số suất"
                    type="number"
                    min={Math.max(issued, 0)}
                    inputMode="numeric"
                    value={f.quantityLimit ?? ""}
                    onChange={(e) => set("quantityLimit", e.target.value === "" ? null : Number(e.target.value))}
                    error={errors.quantityLimit}
                    helper={issued ? `Đã phát ${issued}` : undefined}
                  />
                )}
              </div>
            )}
            <TextField
              label="Trọng số (tỷ lệ trúng)"
              type="number"
              min={1}
              inputMode="numeric"
              value={f.weight || ""}
              onChange={(e) => set("weight", Math.floor(Number(e.target.value)))}
              error={errors.weight}
              helper={estimate != null ? `≈ ${estimate}% ước tính` : "Không nằm trong random (ẩn hoặc hết)"}
            />
          </div>
        </Card>

        <aside className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-muted-600">Xem trước – người trúng sẽ thấy</p>
          <div className="rounded-card bg-night-900 p-4 lg:sticky lg:top-6">
            <GiftCard open={previewOpen} preview />
          </div>
        </aside>
      </div>
      <div className="sticky bottom-0 -mx-4 mt-6 flex gap-3 border-t border-[#E3EAF3] bg-white px-4 py-3 md:hidden">
        <Link to="/admin/gifts" className="inline-flex h-11 flex-1 items-center justify-center rounded-[14px] border-2 border-noel-700 font-bold text-noel-700">
          Hủy
        </Link>
        <Button type="submit" size="md" className="flex-1" loading={saving} loadingText="Đang lưu…">
          Lưu quà
        </Button>
      </div>
    </form>
  );
}

/** CHG-029: nhãn thẻ ước của thành viên (tên người tặng chỉ Super Admin thấy) */
function MemberWishTag({ name }: { name?: string }) {
  return (
    <Badge icon="user" className="mt-1 bg-[#FFF1D2] text-[#7A5410]">
      {name ? `Thành viên tặng · ${name}` : "Thành viên tặng"}
    </Badge>
  );
}
