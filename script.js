// =====================================
// LOST & FOUND : MAIN JAVASCRIPT
// =====================================

const STORAGE_KEY = "collegeLostFoundItems";

// ข้อมูลตัวอย่างเริ่มต้น
const sampleItems = [
    {
        id: 1,
        type: "lost",
        name: "กระเป๋าสตางค์",
        location: "อาคารเรียน 1",
        date: "2026-12-10",
        description: "กระเป๋าสตางค์สีดำ มีบัตรนักศึกษาอยู่ด้านใน",
        reporter: "นักศึกษาตัวอย่าง",
        phone: "0812345678",
        image: "",
        status: "pending"
    },
    {
        id: 2,
        type: "found",
        name: "ขวดน้ำ",
        location: "โรงอาหาร",
        date: "2026-12-11",
        description: "ขวดน้ำสีฟ้า วางอยู่บนโต๊ะ",
        reporter: "นักศึกษาตัวอย่าง",
        phone: "0823456789",
        image: "",
        status: "pending"
    },
    {
        id: 3,
        type: "lost",
        name: "กุญแจรถ",
        location: "ลานจอดรถ",
        date: "2026-12-12",
        description: "พวงกุญแจมีสายคล้องสีแดง",
        reporter: "นักศึกษาตัวอย่าง",
        phone: "0834567890",
        image: "",
        status: "returned"
    }
];

// อ่านข้อมูลจาก LocalStorage
function getItems() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved === null) {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(sampleItems)
            );
            return [...sampleItems];
        }

        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [...sampleItems];

    } catch (error) {
        console.error("เกิดข้อผิดพลาดในการอ่านข้อมูล:", error);
        return [...sampleItems];
    }
}

let items = getItems();

// บันทึกข้อมูล
function saveItems() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// แสดงสถิติ
function updateStats() {
    document.getElementById("totalCount").textContent =
        items.length;

    document.getElementById("lostCount").textContent =
        items.filter(item => item.type === "lost").length;

    document.getElementById("foundCount").textContent =
        items.filter(item => item.type === "found").length;

    document.getElementById("returnedCount").textContent =
        items.filter(item => item.status === "returned").length;
}

// ป้องกันข้อความ HTML จากข้อมูลผู้ใช้
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// แสดงรายการสิ่งของ
function renderItems() {

    const itemList = document.getElementById("itemList");

    const search = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    const typeFilter = document.getElementById("filterType").value;

    const statusFilter = document.getElementById("filterStatus").value;

    const filteredItems = items.filter(item => {

        const matchSearch =
            item.name.toLowerCase().includes(search) ||
            item.location.toLowerCase().includes(search);

        const matchType =
            typeFilter === "all" || item.type === typeFilter;

        const matchStatus =
            statusFilter === "all" || item.status === statusFilter;

        return matchSearch && matchType && matchStatus;
    });

    updateStats();

    if (filteredItems.length === 0) {
        itemList.innerHTML = `
            <div class="empty-message">
                <div style="font-size:45px;">🔍</div>
                <h3>ไม่พบรายการสิ่งของ</h3>
                <p>ลองค้นหาด้วยคำอื่น หรือเพิ่มรายการใหม่</p>
            </div>
        `;
        return;
    }

    itemList.innerHTML = filteredItems.map(item => {

        const typeText = item.type === "lost"
            ? "แจ้งของหาย" : "แจ้งพบของ";

        const typeClass = item.type === "lost"
            ? "lost-badge" : "found-badge";

        const statusText = item.status === "returned"
            ? "ส่งคืนแล้ว" : "กำลังติดตาม";

        const statusClass = item.status === "returned"
            ? "returned-badge" : "pending-badge";

        const imageContent = item.image
            ? `<img src="${escapeHTML(item.image)}"
                 alt="รูปสิ่งของ"
                 onerror="this.parentElement.innerHTML='<div class=&quot;item-emoji&quot;>📦</div>'">`
            : `<div class="item-emoji">📦</div>`;

        return `
            <div class="item-card">

                <div class="item-image">
                    ${imageContent}
                </div>

                <div class="item-info">

                    <span class="type-badge ${typeClass}">
                        ${typeText}
                    </span>

                    <span class="status-badge ${statusClass}">
                        ${statusText}
                    </span>

                    <h3>${escapeHTML(item.name)}</h3>

                    <p>📍 ${escapeHTML(item.location)}</p>

                    <p>📅 ${escapeHTML(item.date)}</p>

                    <button class="detail-button"
                        onclick="showDetail(${Number(item.id)})">
                        ดูรายละเอียด
                    </button>

                </div>
            </div>
        `;
    }).join("");
}

// เพิ่มรายการสิ่งของ
document.getElementById("reportForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const newItem = {
            id: Date.now(),
            type: document.getElementById("itemType").value,
            name: document.getElementById("itemName").value.trim(),
            location: document.getElementById("itemLocation").value.trim(),
            date: document.getElementById("itemDate").value,
            description: document.getElementById("itemDescription").value.trim(),
            reporter: document.getElementById("reporterName").value.trim(),
            phone: document.getElementById("reporterPhone").value.trim(),
            image: document.getElementById("itemImage").value.trim(),
            status: "pending"
        };

        if (!newItem.name || !newItem.location ||
            !newItem.reporter || !newItem.date ||
            !newItem.type || !newItem.phone) {

            alert("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน");
            return;
        }

        items.unshift(newItem);

        try {
            saveItems();
        } catch (error) {
            items.shift();
            alert("ไม่สามารถบันทึกข้อมูลได้ พื้นที่จัดเก็บอาจเต็ม");
            return;
        }

        alert("ส่งข้อมูลแจ้งสิ่งของเรียบร้อยแล้ว!");

        this.reset();

        renderItems();

        document.getElementById("items").scrollIntoView({
            behavior: "smooth"
        });
    });

// แสดงรายละเอียด
function showDetail(id) {

    const item = items.find(item => item.id === id);

    if (!item) return;

    const typeText = item.type === "lost"
        ? "แจ้งของหาย" : "แจ้งพบของ";

    const statusText = item.status === "returned"
        ? "ส่งคืนแล้ว" : "กำลังติดตาม";

    const modal = document.getElementById("detailModal");

    document.getElementById("modalBody").innerHTML = `

        <h2 style="margin-bottom:15px;">
            รายละเอียดสิ่งของ
        </h2>

        <p><strong>ประเภท:</strong> ${typeText}</p>

        <p><strong>ชื่อสิ่งของ:</strong>
            ${escapeHTML(item.name)}</p>

        <p><strong>สถานที่:</strong>
            ${escapeHTML(item.location)}</p>

        <p><strong>วันที่:</strong>
            ${escapeHTML(item.date)}</p>

        <p><strong>รายละเอียด:</strong>
            ${escapeHTML(item.description || "-")}</p>

        <p><strong>ผู้แจ้ง:</strong>
            ${escapeHTML(item.reporter)}</p>

        <p><strong>เบอร์ติดต่อ:</strong>
            ${escapeHTML(item.phone)}</p>

        <p><strong>สถานะ:</strong> ${statusText}</p>

        <div class="modal-actions">

            ${item.status !== "returned" ? `
                <button class="return-button"
                    onclick="markReturned(${Number(item.id)})">
                    ✓ ยืนยันส่งคืนแล้ว
                </button>
            ` : ""}

            <button class="delete-button"
                onclick="deleteItem(${Number(item.id)})">
                ลบรายการ
            </button>

        </div>
    `;

    modal.classList.add("show");
}

// เปลี่ยนสถานะเป็นส่งคืนแล้ว
function markReturned(id) {

    const item = items.find(item => item.id === id);

    if (!item) return;

    if (confirm("ยืนยันว่ารายการนี้ส่งคืนเจ้าของแล้วใช่หรือไม่?")) {

        const oldStatus = item.status;
        item.status = "returned";

        try {
            saveItems();
        } catch (error) {
            item.status = oldStatus;
            alert("ไม่สามารถบันทึกสถานะได้");
            return;
        }

        closeModal();
        renderItems();

        alert("เปลี่ยนสถานะเรียบร้อยแล้ว");
    }
}

// ลบรายการ
function deleteItem(id) {

    if (confirm("คุณต้องการลบรายการนี้ใช่หรือไม่?")) {

        const oldItems = items;
        items = items.filter(item => item.id !== id);

        try {
            saveItems();
        } catch (error) {
            items = oldItems;
            alert("ไม่สามารถลบข้อมูลได้");
            return;
        }

        closeModal();
        renderItems();

        alert("ลบรายการเรียบร้อยแล้ว");
    }
}

// ปิดหน้ารายละเอียด
function closeModal() {
    document.getElementById("detailModal")
        .classList.remove("show");
}

document.getElementById("closeModal")
    .addEventListener("click", closeModal);

document.getElementById("detailModal")
    .addEventListener("click", function(event) {
        if (event.target === this) {
            closeModal();
        }
    });

// ระบบค้นหา
document.getElementById("searchInput")
    .addEventListener("input", renderItems);

// ระบบกรองประเภท
document.getElementById("filterType")
    .addEventListener("change", renderItems);

// ระบบกรองสถานะ
document.getElementById("filterStatus")
    .addEventLis