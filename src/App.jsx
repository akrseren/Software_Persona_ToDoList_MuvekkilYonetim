import { useState, useEffect } from "react";

const ADLIYELER = [
  "İstanbul Anadolu Adliyesi",
  "İstanbul Çağlayan Adliyesi",
  "Ankara Adliyesi",
  "İzmir Adliyesi",
  "Bursa Adliyesi",
  "Antalya Adliyesi",
  "Adana Adliyesi",
  "Konya Adliyesi",
  "Gaziantep Adliyesi",
  "Kayseri Adliyesi",
  "Eskişehir Adliyesi",
  "Mersin Adliyesi",
];

const DAVA_TURLERI = [
  "Boşanma Davası",
  "Ceza Davası",
  "İş Davası",
  "Tazminat Davası",
  "Miras Davası",
  "Kira Davası",
  "Ticaret Davası",
  "İdare Davası",
  "İcra Takibi",
  "Velayet Davası",
  "Gayrimenkul Davası",
  "Alacak Davası",
];

const DAVA_DURUMLARI = ["Devam Ediyor", "Karar Verildi", "Temyizde", "Tamamlandı", "Askıya Alındı"];

const STATUS_COLORS = {
  "Devam Ediyor": { bg: "#EAF3DE", text: "#3B6D11", dot: "#639922" },
  "Karar Verildi": { bg: "#E6F1FB", text: "#185FA5", dot: "#378ADD" },
  Temyizde: { bg: "#FAEEDA", text: "#854F0B", dot: "#BA7517" },
  Tamamlandı: { bg: "#E1F5EE", text: "#0F6E56", dot: "#1D9E75" },
  "Askıya Alındı": { bg: "#FCEBEB", text: "#A32D2D", dot: "#E24B4A" },
};

const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const EMPTY_FORM = {
  ad: "",
  soyad: "",
  tc: "",
  telefon: "",
  email: "",
  davaTuru: "",
  adliye: "",
  dosyaNo: "",
  durum: "Devam Ediyor",
  aciklama: "",
};

export default function App() {
  const [muvekkiller, setMuvekkiller] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("muvekkiller") || "[]");
    } catch {
      return [];
    }
  });

  const [modal, setModal] = useState(null); // null | "ekle" | "duzenle" | "detay"
  const [seciliId, setSeciliId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [arama, setArama] = useState("");
  const [filtreDurum, setFiltreDurum] = useState("Tümü");
  const [silOnay, setSilOnay] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem("muvekkiller", JSON.stringify(muvekkiller));
  }, [muvekkiller]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filtrelenmis = muvekkiller.filter((m) => {
    const aramaEsles =
      `${m.ad} ${m.soyad} ${m.tc} ${m.dosyaNo} ${m.davaTuru}`.toLowerCase().includes(arama.toLowerCase());
    const durumEsles = filtreDurum === "Tümü" || m.durum === filtreDurum;
    return aramaEsles && durumEsles;
  });

  const modalAc = (tur, id = null) => {
    if (tur === "ekle") {
      setForm(EMPTY_FORM);
      setSeciliId(null);
    } else if (tur === "duzenle" && id) {
      const m = muvekkiller.find((x) => x.id === id);
      setForm({ ...m });
      setSeciliId(id);
    } else if (tur === "detay" && id) {
      setSeciliId(id);
    }
    setModal(tur);
  };

  const modalKapat = () => {
    setModal(null);
    setSeciliId(null);
  };

  const kaydet = () => {
    if (!form.ad || !form.soyad || !form.davaTuru || !form.adliye) {
      showToast("Ad, Soyad, Dava Türü ve Adliye zorunludur.", "error");
      return;
    }
    if (modal === "ekle") {
      const yeni = { ...form, id: generateId(), kayitTarih: new Date().toLocaleDateString("tr-TR") };
      setMuvekkiller((prev) => [yeni, ...prev]);
      showToast("Müvekkil başarıyla eklendi.");
    } else {
      setMuvekkiller((prev) => prev.map((m) => (m.id === seciliId ? { ...form, id: seciliId, kayitTarih: m.kayitTarih } : m)));
      showToast("Müvekkil bilgileri güncellendi.");
    }
    modalKapat();
  };

  const sil = (id) => {
    setMuvekkiller((prev) => prev.filter((m) => m.id !== id));
    setSilOnay(null);
    if (modal === "detay") modalKapat();
    showToast("Müvekkil kaydı silindi.", "warn");
  };

  const secili = muvekkiller.find((m) => m.id === seciliId);

  return (
    <div style={{ minHeight: "100vh", background: "#0D1117", color: "#E6EDF3", fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>
      {/* HEADER */}
      <header style={{ background: "#161B22", borderBottom: "1px solid #30363D", padding: "0 2rem" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg, #1F6FEB, #388BFD)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚖</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#E6EDF3", letterSpacing: 0.3 }}>LexClient</div>
              <div style={{ fontSize: 11, color: "#8B949E" }}>Müvekkil Yönetim Sistemi</div>
            </div>
          </div>
          <button onClick={() => modalAc("ekle")} style={styles.primaryBtn}>
            + Yeni Müvekkil
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "2rem" }}>
        {/* STAT CARDS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Toplam Müvekkil", value: muvekkiller.length, color: "#388BFD" },
            { label: "Devam Eden Dava", value: muvekkiller.filter((m) => m.durum === "Devam Ediyor").length, color: "#3FB950" },
            { label: "Temyizde", value: muvekkiller.filter((m) => m.durum === "Temyizde").length, color: "#D29922" },
            { label: "Tamamlanan", value: muvekkiller.filter((m) => m.durum === "Tamamlandı").length, color: "#1D9E75" },
          ].map((s) => (
            <div key={s.label} style={styles.statCard}>
              <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "#8B949E", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* ARAMA & FİLTRE */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <input
            placeholder="🔍  Ad, soyad, TC veya dosya no ara..."
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            style={{ ...styles.input, flex: "1 1 240px", background: "#161B22", paddingLeft: 16 }}
          />
          <select value={filtreDurum} onChange={(e) => setFiltreDurum(e.target.value)} style={{ ...styles.select, minWidth: 160 }}>
            <option>Tümü</option>
            {DAVA_DURUMLARI.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>

        {/* TABLO */}
        <div style={styles.card}>
          {filtrelenmis.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "#8B949E" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📁</div>
              <div style={{ fontSize: 15 }}>{muvekkiller.length === 0 ? "Henüz müvekkil kaydı yok." : "Arama sonucu bulunamadı."}</div>
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #30363D" }}>
                  {["Müvekkil", "TC Kimlik", "Dava Türü", "Adliye", "Dosya No", "Durum", "İşlemler"].map((h) => (
                    <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: "#8B949E", fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrelenmis.map((m, i) => {
                  const sc = STATUS_COLORS[m.durum] || STATUS_COLORS["Devam Ediyor"];
                  return (
                    <tr key={m.id} style={{ borderBottom: "1px solid #21262D", transition: "background 0.15s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#161B22")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                      <td style={{ padding: "12px 12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#1F6FEB22", border: "1px solid #1F6FEB44", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#388BFD", flexShrink: 0 }}>
                            {m.ad[0]}{m.soyad[0]}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: "#E6EDF3" }}>{m.ad} {m.soyad}</div>
                            <div style={{ fontSize: 11, color: "#8B949E" }}>{m.email || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "12px", color: "#8B949E", fontFamily: "monospace", fontSize: 13 }}>{m.tc || "—"}</td>
                      <td style={{ padding: "12px", color: "#C9D1D9" }}>{m.davaTuru}</td>
                      <td style={{ padding: "12px", color: "#8B949E", fontSize: 12 }}>{m.adliye}</td>
                      <td style={{ padding: "12px", color: "#388BFD", fontFamily: "monospace", fontSize: 12 }}>{m.dosyaNo || "—"}</td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ background: sc.bg + "22", color: sc.text, border: `1px solid ${sc.dot}44`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600, whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 5 }}>
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: sc.dot, display: "inline-block" }}></span>
                          {m.durum}
                        </span>
                      </td>
                      <td style={{ padding: "12px" }}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button onClick={() => modalAc("detay", m.id)} style={styles.iconBtn} title="Detay">👁</button>
                          <button onClick={() => modalAc("duzenle", m.id)} style={styles.iconBtn} title="Düzenle">✏️</button>
                          <button onClick={() => setSilOnay(m.id)} style={{ ...styles.iconBtn, color: "#F85149" }} title="Sil">🗑</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: "#8B949E" }}>
          {filtrelenmis.length} kayıt gösteriliyor {muvekkiller.length !== filtrelenmis.length ? `(toplam ${muvekkiller.length})` : ""}
        </div>
      </main>

      {/* MODAL: EKLE / DÜZENLE */}
      {(modal === "ekle" || modal === "duzenle") && (
        <Overlay onClose={modalKapat}>
          <div style={styles.modalBox}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>{modal === "ekle" ? "Yeni Müvekkil Ekle" : "Müvekkil Bilgilerini Düzenle"}</h2>
              <button onClick={modalKapat} style={styles.closeBtn}>✕</button>
            </div>
            <div style={{ padding: "1.5rem", overflowY: "auto", maxHeight: "calc(90vh - 130px)" }}>
              <FormGrid form={form} setForm={setForm} />
            </div>
            <div style={styles.modalFooter}>
              <button onClick={modalKapat} style={styles.secondaryBtn}>İptal</button>
              <button onClick={kaydet} style={styles.primaryBtn}>{modal === "ekle" ? "Kaydet" : "Güncelle"}</button>
            </div>
          </div>
        </Overlay>
      )}

      {/* MODAL: DETAY */}
      {modal === "detay" && secili && (
        <Overlay onClose={modalKapat}>
          <div style={styles.modalBox}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Müvekkil Detayı</h2>
              <button onClick={modalKapat} style={styles.closeBtn}>✕</button>
            </div>
            <div style={{ padding: "1.5rem", overflowY: "auto", maxHeight: "calc(90vh - 130px)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24, padding: "1rem", background: "#161B22", borderRadius: 10, border: "1px solid #30363D" }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#1F6FEB22", border: "2px solid #388BFD", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, color: "#388BFD" }}>
                  {secili.ad[0]}{secili.soyad[0]}
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#E6EDF3" }}>{secili.ad} {secili.soyad}</div>
                  <div style={{ fontSize: 13, color: "#8B949E" }}>Kayıt: {secili.kayitTarih}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  ["TC Kimlik No", secili.tc],
                  ["Telefon", secili.telefon],
                  ["E-Posta", secili.email],
                  ["Dava Türü", secili.davaTuru],
                  ["Adliye", secili.adliye],
                  ["Dosya No", secili.dosyaNo],
                  ["Durum", secili.durum],
                ].map(([label, val]) => (
                  <div key={label} style={{ background: "#161B22", border: "1px solid #30363D", borderRadius: 8, padding: "10px 14px" }}>
                    <div style={{ fontSize: 11, color: "#8B949E", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</div>
                    <div style={{ fontSize: 14, color: "#C9D1D9", fontWeight: 500 }}>{val || "—"}</div>
                  </div>
                ))}
              </div>
              {secili.aciklama && (
                <div style={{ marginTop: 12, background: "#161B22", border: "1px solid #30363D", borderRadius: 8, padding: "10px 14px" }}>
                  <div style={{ fontSize: 11, color: "#8B949E", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Açıklama / Notlar</div>
                  <div style={{ fontSize: 14, color: "#C9D1D9", lineHeight: 1.6 }}>{secili.aciklama}</div>
                </div>
              )}
            </div>
            <div style={styles.modalFooter}>
              <button onClick={() => setSilOnay(secili.id)} style={{ ...styles.secondaryBtn, color: "#F85149", borderColor: "#F8514944" }}>Sil</button>
              <button onClick={() => { modalKapat(); setTimeout(() => modalAc("duzenle", secili.id), 50); }} style={styles.primaryBtn}>Düzenle</button>
            </div>
          </div>
        </Overlay>
      )}

      {/* SİL ONAY */}
      {silOnay && (
        <Overlay onClose={() => setSilOnay(null)}>
          <div style={{ ...styles.modalBox, maxWidth: 420 }}>
            <div style={{ padding: "2rem", textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
              <h3 style={{ color: "#E6EDF3", marginBottom: 8 }}>Kaydı silmek istiyor musunuz?</h3>
              <p style={{ color: "#8B949E", fontSize: 14 }}>Bu işlem geri alınamaz.</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 24 }}>
                <button onClick={() => setSilOnay(null)} style={styles.secondaryBtn}>Vazgeç</button>
                <button onClick={() => sil(silOnay)} style={{ ...styles.primaryBtn, background: "#F85149", borderColor: "#F85149" }}>Evet, Sil</button>
              </div>
            </div>
          </div>
        </Overlay>
      )}

      {/* TOAST */}
      {toast && (
        <div style={{ position: "fixed", bottom: 24, right: 24, background: toast.type === "error" ? "#F85149" : toast.type === "warn" ? "#D29922" : "#3FB950", color: "#fff", padding: "12px 20px", borderRadius: 8, fontSize: 14, fontWeight: 500, boxShadow: "0 4px 20px rgba(0,0,0,0.4)", zIndex: 9999, transition: "opacity 0.3s" }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

function Overlay({ children, onClose }) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function FormGrid({ form, setForm }) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      <Field label="Ad *" value={form.ad} onChange={set("ad")} placeholder="Örn: Ahmet" />
      <Field label="Soyad *" value={form.soyad} onChange={set("soyad")} placeholder="Örn: Yılmaz" />
      <Field label="TC Kimlik No" value={form.tc} onChange={set("tc")} placeholder="12345678901" maxLength={11} />
      <Field label="Telefon" value={form.telefon} onChange={set("telefon")} placeholder="0532 000 00 00" />
      <Field label="E-Posta" value={form.email} onChange={set("email")} placeholder="eposta@example.com" type="email" />
      <Field label="Dosya No" value={form.dosyaNo} onChange={set("dosyaNo")} placeholder="2024/1234 E." />
      <div>
        <label style={styles.label}>Dava Türü *</label>
        <select value={form.davaTuru} onChange={set("davaTuru")} style={styles.select}>
          <option value="">Seçiniz...</option>
          {DAVA_TURLERI.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>
      <div>
        <label style={styles.label}>Adliye *</label>
        <select value={form.adliye} onChange={set("adliye")} style={styles.select}>
          <option value="">Seçiniz...</option>
          {ADLIYELER.map((a) => <option key={a}>{a}</option>)}
        </select>
      </div>
      <div>
        <label style={styles.label}>Dava Durumu</label>
        <select value={form.durum} onChange={set("durum")} style={styles.select}>
          {["Devam Ediyor", "Karar Verildi", "Temyizde", "Tamamlandı", "Askıya Alındı"].map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>
      <div style={{ gridColumn: "1 / -1" }}>
        <label style={styles.label}>Açıklama / Notlar</label>
        <textarea value={form.aciklama} onChange={set("aciklama")} rows={3} placeholder="Dava hakkında ek notlar..." style={{ ...styles.input, resize: "vertical", height: "auto" }} />
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text", maxLength }) {
  return (
    <div>
      <label style={styles.label}>{label}</label>
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} maxLength={maxLength} style={styles.input} />
    </div>
  );
}

const styles = {
  primaryBtn: {
    background: "#1F6FEB",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "8px 18px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  secondaryBtn: {
    background: "transparent",
    color: "#8B949E",
    border: "1px solid #30363D",
    borderRadius: 8,
    padding: "8px 18px",
    fontSize: 14,
    cursor: "pointer",
  },
  iconBtn: {
    background: "transparent",
    border: "1px solid #30363D",
    borderRadius: 6,
    padding: "4px 8px",
    cursor: "pointer",
    fontSize: 14,
    color: "#8B949E",
  },
  input: {
    width: "100%",
    background: "#0D1117",
    border: "1px solid #30363D",
    borderRadius: 8,
    padding: "9px 12px",
    color: "#E6EDF3",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  },
  select: {
    width: "100%",
    background: "#0D1117",
    border: "1px solid #30363D",
    borderRadius: 8,
    padding: "9px 12px",
    color: "#E6EDF3",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  },
  label: {
    display: "block",
    fontSize: 12,
    color: "#8B949E",
    marginBottom: 6,
    fontWeight: 500,
  },
  card: {
    background: "#161B22",
    border: "1px solid #30363D",
    borderRadius: 12,
    overflow: "hidden",
  },
  statCard: {
    background: "#161B22",
    border: "1px solid #30363D",
    borderRadius: 10,
    padding: "1rem 1.25rem",
  },
  modalBox: {
    background: "#161B22",
    border: "1px solid #30363D",
    borderRadius: 14,
    width: "min(680px, 95vw)",
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem 1.5rem",
    borderBottom: "1px solid #30363D",
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 700,
    color: "#E6EDF3",
    margin: 0,
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "#8B949E",
    fontSize: 18,
    cursor: "pointer",
    padding: "4px 8px",
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 12,
    padding: "1rem 1.5rem",
    borderTop: "1px solid #30363D",
  },
};
