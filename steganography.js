const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let stegoReady = false;
let extractedChar = "";

/* PAGE SWITCH */
function showExtractPage(){
    document.getElementById("hidePage").classList.add("hidden");
    document.getElementById("extractPage").classList.remove("hidden");
}

/* IMAGE PREVIEW */
hideImage.addEventListener("change", e => {
    hidePreview.src = URL.createObjectURL(e.target.files[0]);
});

extractImage.addEventListener("change", e => {
    extractPreview.src = URL.createObjectURL(e.target.files[0]);
});

/* CHAR ↔ BINARY */
function charToBinary(c){
    return c.charCodeAt(0).toString(2).padStart(8,'0');
}
function binaryToChar(b){
    return String.fromCharCode(parseInt(b,2));
}

/* HIDE CHARACTER */
function hideCharacter(){
    const file = hideImage.files[0];
    const char = hideChar.value;

    if(!file || char.length !== 1){
        alert("Select image and enter ONE character");
        return;
    }

    const img = new Image();
    img.onload = () => {
        ctx.drawImage(img,0,0,256,256);
        let imgData = ctx.getImageData(0,0,256,256);
        let d = imgData.data;

        // Convert to grayscale
        for(let i=0;i<d.length;i+=4){
            let g = (d[i]+d[i+1]+d[i+2])/3;
            d[i]=d[i+1]=d[i+2]=g;
        }

        let bin = charToBinary(char);
        for(let i=0;i<8;i++){
            d[i*4] = (d[i*4] & 254) | Number(bin[i]);
        }

        ctx.putImageData(imgData,0,0);
        stegoReady = true;
        alert("Character hidden successfully");
    };
    img.src = URL.createObjectURL(file);
}

/* DOWNLOAD STEGO IMAGE */
function downloadStego(){
    if(!stegoReady){
        alert("Hide character first");
        return;
    }
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "stego_image.png";
    a.click();

    showExtractPage(); // switch AFTER download
}

/* EXTRACT CHARACTER */
function extractCharacter(){
    const file = extractImage.files[0];
    if(!file){
        alert("Upload stego image");
        return;
    }

    const img = new Image();
    img.onload = () => {
        ctx.drawImage(img,0,0,256,256);
        let imgData = ctx.getImageData(0,0,256,256);
        let d = imgData.data;

        let bin="";
        for(let i=0;i<8;i++){
            bin += (d[i*4] & 1);
        }

        extractedChar = binaryToChar(bin);
        result.innerText = "Extracted Character: " + extractedChar;
    };
    img.src = URL.createObjectURL(file);
}

/* SPEAK CHARACTER */
function speakCharacter(){
    if(!extractedChar){
        alert("Extract character first");
        return;
    }
    speechSynthesis.speak(
        new SpeechSynthesisUtterance(extractedChar)
    );
}
