const AIRTABLE_API_BASE = "https://api.airtable.com/v0";

export const AIRTABLE_TABLE_INQUIRIES = "tbln6HTURFF1UHJ1h";

// 「更新できる馬主名刺」専用フォームの書き込み先。相談・依頼フォームとはテーブル（必要に応じてベースも）を分ける。
export const AIRTABLE_TABLE_MCARD = "tbl1INF4pFppRavnn";

// 英語版の問い合わせ専用。日本語版の「問い合わせ」テーブルには書かない。
export const AIRTABLE_EN_BASE_ID = "appppqotIvFGnZLTH";
export const AIRTABLE_TABLE_EN_INQUIRIES = "tblwvcsiid3vcyqt8";

export async function createAirtableRecord(
  tableId: string,
  fields: Record<string, unknown>,
  baseIdOverride?: string,
  tokenOverride?: string
) {
  const token = tokenOverride || process.env.AIRTABLE_TOKEN;
  const baseId = baseIdOverride || process.env.AIRTABLE_BASE_ID;

  if (!token || !baseId) {
    throw new Error("Airtable env vars (AIRTABLE_TOKEN / AIRTABLE_BASE_ID) are not set");
  }

  const res = await fetch(`${AIRTABLE_API_BASE}/${baseId}/${tableId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      records: [{ fields }],
      typecast: true,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Airtable request failed (${res.status}): ${body}`);
  }

  return res.json();
}

// 日本語版の相談・依頼の記録。「認知経路」に未登録の選択肢があって拒否された場合（422）は、
// 問い合わせ自体を取りこぼさないよう、認知経路を本文に移して登録し直す。
export async function createInquiryRecord(fields: Record<string, unknown>) {
  try {
    return await createAirtableRecord(AIRTABLE_TABLE_INQUIRIES, fields);
  } catch (err) {
    const { 認知経路: awareness, ...rest } = fields;
    if (!Array.isArray(awareness) || !(err instanceof Error) || !err.message.includes("(422)")) throw err;
    console.error(err);
    return createAirtableRecord(AIRTABLE_TABLE_INQUIRIES, {
      ...rest,
      希望内容詳細: `${rest["希望内容詳細"]}\n\n【認知経路】${awareness.join(", ")}`,
    });
  }
}

// 英語版の注文（「海外注文」）専用。トークンも専用の AIRTABLE_EN_ORDER_TOKEN を使う。
export const AIRTABLE_TABLE_EN_ORDERS = "tblGn1Hgh7WzQWaQB";

export interface AirtableRecord {
  id: string;
  fields: Record<string, unknown>;
}

// 項目名で絞り込んで 1 件探す。見つからなければ undefined。
export async function findAirtableRecord(
  tableId: string,
  formula: string,
  baseId: string,
  token: string | undefined
): Promise<AirtableRecord | undefined> {
  if (!token) throw new Error("Airtable token is not set");
  const url = `${AIRTABLE_API_BASE}/${baseId}/${tableId}?maxRecords=1&filterByFormula=${encodeURIComponent(formula)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    throw new Error(`Airtable find failed (${res.status}): ${await res.text()}`);
  }
  const json = (await res.json()) as { records?: AirtableRecord[] };
  return json.records?.[0];
}

export async function updateAirtableRecord(
  tableId: string,
  recordId: string,
  fields: Record<string, unknown>,
  baseId: string,
  token: string | undefined
) {
  if (!token) throw new Error("Airtable token is not set");
  const res = await fetch(`${AIRTABLE_API_BASE}/${baseId}/${tableId}/${recordId}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ fields, typecast: true }),
  });
  if (!res.ok) {
    throw new Error(`Airtable update failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

export function nowInJST(): string {
  const d = new Date();
  const offsetMs = 9 * 60 * 60 * 1000;
  const jst = new Date(d.getTime() + offsetMs);
  const iso = jst.toISOString().replace("Z", "+09:00");
  return iso.replace(".000", "");
}
