"use strict";
const state = document.getElementById("state");
async function getJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}
(async () => {
  const index = await getJson("./archive.json");
  if (index.schemaVersion !== 1 || index.kind !== "pilot" || index.sessions.length !== 1) throw new Error("index");
  const item = index.sessions[0];
  if (!/^sessions\/\d+\/\d+\/\d+\/\d{4}-\d{2}-\d{2}\.json$/.test(item.path)) throw new Error("path");
  const sample = await getJson("./" + item.path);
  if (sample.schemaVersion !== 1 || sample.kind !== "limited-pilot-sample" || sample.date !== item.date || sample.rollCalls.length !== item.rollCallCount || sample.rollCalls.some(call => call.votes.length !== item.memberCount)) throw new Error("coverage");
  const list = document.getElementById("votes");
  for (const call of sample.rollCalls) {
    const li = document.createElement("li");
    li.textContent = call.billName + " (" + call.votes.length + "명 표결)";
    list.append(li);
  }
  state.textContent = "보관 데이터 확인: 안건 " + item.rollCallCount + "건 · 의원 " + item.memberCount + "명";
})().catch(() => { state.textContent = "보관 데이터를 불러오지 못했습니다. 이 오류는 운영 사이트와 별개입니다."; });
