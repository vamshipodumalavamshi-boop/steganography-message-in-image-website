/* ---------- Helpers ---------- */
function textToBinary(text) {
    return text.split('').map(char =>
        char.charCodeAt(0).toString(2).padStart(8, '0')
    ).join('') + "00000000"; // END MARKER
}

function binaryToText(binary) {
    let chars = [];
    for (let i = 0; i < binary.length; i += 8) {
        let byte = binary.slice(i, i + 8);
        if (byte === "00000000") break;
        chars.push(String.fromCharCode(parseInt(byte, 2)));
    }
    return chars.join('');
}

/* ---------- Encode ---------- */
document.getElementById("encode-btn").onclick = function () {
    const file = document.getElementById("encode-image").files[0];
    const text = document.getElementById("encode-text").value;

    if (!file) return alert("Please select an image.");
    if (!text) return alert("Please enter text.");

    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();

        img.onload = function () {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d");

            ctx.drawImage(img, 0, 0);

            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imgData.data;

            const binary = textToBinary(text);

            if (binary.length > data.length)
                return alert("Message too large for this image!");

            for (let i = 0; i < binary.length; i++) {
                data[i] = (data[i] & 0xFE) | Number(binary[i]);
            }

            ctx.putImageData(imgData, 0, 0);

            const encodedURL = canvas.toDataURL("image/png");

            document.getElementById("encoded-preview").src = encodedURL;
            document.getElementById("encoded-preview").style.display = "block";

            const a = document.createElement("a");
            a.href = encodedURL;
            a.download = "encoded-image.png";
            a.click();
        };

        img.src = e.target.result;
    };

    reader.readAsDataURL(file);
};

/* ---------- Decode ---------- */
document.getElementById("decode-btn").onclick = function () {
    const file = document.getElementById("decode-image").files[0];
    if (!file) return alert("Please select encoded image.");

    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();

        img.onload = function () {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d");

            ctx.drawImage(img, 0, 0);

            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

            let binary = "";
            for (let i = 0; i < imgData.length; i++) {
                binary += (imgData[i] & 1);
            }

            const text = binaryToText(binary);
            document.getElementById("decoded-output").innerText = text;

            if (!text) alert("No hidden text found.");
        };

        img.src = e.target.result;
    };

    reader.readAsDataURL(file);
};

/* ---------- Download decoded text ---------- */
document.getElementById("download-decoded-btn").onclick = function () {
    const text = document.getElementById("decoded-output").innerText;
    if (!text) return alert("No decoded text available.");

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "decoded-text.txt";
    a.click();

    URL.revokeObjectURL(url);
};
