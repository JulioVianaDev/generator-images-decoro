import { GoogleGenerativeAI } from "@google/generative-ai"
import fs from "fs"
import path from "path"
import mime from "mime-types"
import dotenv from "dotenv"

dotenv.config()

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  const comfortOptions = [
    {
      id: "plants",
      label: "Plantas",
      image: "/images/partials/plantas.jpg",
      emoji: "🌿",
    },
    {
      id: "paintings",
      label: "Quadros",
      image: "/images/partials/quadros.jpg",
      emoji: "🖼️",
    },
    {
      id: "sculptures",
      label: "Escultura",
      image: "/images/partials/estatuas.jpg",
      emoji: "🗿",
    },
    {
      id: "fireplace",
      label: "Lareiras",
      image: "/images/partials/lareira.jpg",
      emoji: "🔥",
    },
    {
      id: "aquarium",
      label: "Aquário",
      image: "/images/partials/aquario.jpg",
      emoji: "🐠",
    },
    {
      id: "hometheater",
      label: "Home Theater",
      image: "/images/partials/home-theater.jpg",
      emoji: "🎬",
    },
    {
      id: "library",
      label: "Biblioteca",
      image: "/images/partials/biblioteca.jpg",
      emoji: "📚",
    },
    {
      id: "mirrors",
      label: "Espelhos",
      image: "/images/partials/espelhos.jpg",
      emoji: "🪞",
    },
    {
      id: "adega",
      label: "Adega",
      image: "/images/partials/adega.jpg",
      emoji: "🍷",
    },
    {
      id: "bar",
      label: "Bar de bebidas",
      image: "/images/partials/adega.jpg",
      emoji: "🍷",
    },
    {
      id: "frigobar",
      label: "Frigobar",
      image: "/images/partials/frigobar.jpg",
      emoji: "🍸",
    },
    {
      id: "mesa-de-bilhar",
      label: "Mesa de Bilhar",
      image: "/images/partials/mesa-de-bilhar.jpg",
      emoji: "🎱",
    },
  ]
  const styles = [
    { value: "modern", label: "Moderno" },
    { value: "classic", label: "Clássico" },
    { value: "rustic", label: "Rústico" },
    { value: "minimalist", label: "Minimalista" },
    { value: "industrial", label: "Industrial" },
    { value: "scandinavian", label: "Escandinavo" },
    { value: "maximalist", label: "Maximalista" },
    { value: "contemporary", label: "Contemporâneo" },
    { value: "tropical", label: "Tropical" },
    { value: "vintage", label: "Retrô/Vintage" },
  ]

  const colors = [
    { value: "white", label: "Branco" },
    { value: "beige", label: "Bege" },
    { value: "gray", label: "Cinza" },
    { value: "black", label: "Preto" },
    { value: "blue", label: "Azul" },
    { value: "green", label: "Verde" },
    { value: "yellow", label: "Amarelo" },
    { value: "red", label: "Vermelho" },
    { value: "purple", label: "Roxo" },
    { value: "pink", label: "Rosa" },
    { value: "brown", label: "Marrom" },
    { value: "navy", label: "Azul Marinho" },
  ]

  const textures = [
    { value: "wood", label: "Madeira" },
    { value: "metal", label: "Metal" },
    { value: "fabric", label: "Tecido" },
    { value: "glass", label: "Vidro" },
    { value: "stone", label: "Pedra" },
    { value: "leather", label: "Couro" },
  ]
// Your quiz data
const quizData = {
  colorPalette: ["blue", "green", "brown"],
  comfortElements: ["plants", "aquarium", "hometheater", "sculptures"],
  decorationStyles: ["tropical"],
  textures: ["wood", "iron"],
}

// The environment folders
const environments = ["kitchen", "bathroom", "living_room", "room", "empty"]

/**
 * Get the next generation number by finding the latest number in the output folder
 */
function getNextGenerationNumber() {
  const outputBaseDir = path.resolve("./output")
  
  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputBaseDir)) {
    return 1
  }

  // Read all folders in the output directory
  const folders = fs.readdirSync(outputBaseDir, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name)

  // Find the highest numeric folder number
  let maxNumber = 0
  for (const folder of folders) {
    const num = parseInt(folder, 10)
    if (!isNaN(num) && num > maxNumber) {
      maxNumber = num
    }
  }

  // Return next generation number
  return maxNumber + 1
}

async function decorateImage(env, imageFile, generationNumber) {
  const imagePath = path.resolve(`./images/${env}/${imageFile}`)
  const mimeType = mime.lookup(imagePath)

  if (
    !mimeType ||
    !["image/jpeg", "image/png", "image/webp"].includes(mimeType)
  ) {
    console.warn(
      `⚠️ Skipping ${imageFile} (unsupported type: ${mimeType || "unknown"})`
    )
    return
  }

  const prompt = `
    Decorate this ${env} based on arquitecture design to one family does with these details:
    - Color palette: ${quizData.colorPalette.join(", ")}
    - Comfort elements: ${quizData.comfortElements.join(", ")}
    - Decoration style: ${quizData.decorationStyles.join(", ")}
    - Textures: ${quizData.textures.join(", ")}
    Keep the same proportions and layout of the original image — just redecorate it.
  `
//   const prompt = `
//     Decorate this ${env} based on these details:
//     - Color palette: ${quizData.colorPalette.join(", ")}
//     - Comfort elements: ${quizData.comfortElements.join(", ")}
//     - Decoration style: ${quizData.decorationStyles.join(", ")}
//     - Textures: ${quizData.textures.join(", ")}
//     Keep the same proportions and layout of the original image — just redecorate it.
//   `

  const outputDir = path.resolve(`./output/${generationNumber}/${env}`)
  fs.mkdirSync(outputDir, { recursive: true })

  try {
    // Read image file as base64
    const imageBuffer = fs.readFileSync(imagePath)
    const imageBase64 = imageBuffer.toString("base64")

    // Get the Gemini model for image editing (gemini-2.5-flash-image)
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-image",
      generationConfig: {
        temperature: 0.7,
        topK: 32,
        topP: 1,
      },
    })

    // Prepare multimodal input with image and text prompt
    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mimeType,
      },
    }

    const structuralSection = `RESTRIÇÕES ESTRUTURAIS (NÃO ALTERAR):
- PAREDES, JANELAS e PORTAS devem ser preservadas integralmente (posições, dimensões, vãos, geometrias e perspectiva).
- Não criar, mover, remover ou redimensionar paredes, janelas ou portas.`

    const fullPrompt = `${prompt}

IMPORTANTE: Como modelo especializado em edição de imagens (Gemini 2.5 Flash Image), você deve aplicar as modificações diretamente na imagem seguindo exatamente as especificações acima.

${structuralSection}

Modificações a serem aplicadas:
- Cores e materiais: Aplicar paleta de cores especificada (${quizData.colorPalette.join(", ")})
- Mobiliário: Adicionar/remover mobiliário conforme especificado (${quizData.comfortElements.join(", ")})
- Elementos decorativos: Adicionar elementos decorativos conforme estilo (${quizData.decorationStyles.join(", ")})
- Texturas: Aplicar texturas especificadas (${quizData.textures.join(", ")})
- Estilo geral: Aplicar o estilo e atmosfera especificados

Retorne a imagem modificada seguindo as restrições e especificações do prompt.`

    // Generate decorated image
    const result = await model.generateContent([fullPrompt, imagePart])

    // Extract image from response
    const response = await result.response
    let generatedImageData = null

    // Check if response has candidates
    if (!response.candidates || response.candidates.length === 0) {
      console.error(`❌ No candidates in response for ${env}/${imageFile}`)
      throw new Error("No candidates returned from Gemini")
    }

    // Log response structure for debugging
    console.log(`🔍 Processing response for ${env}/${imageFile}...`)
    console.log(`   Candidates count: ${response.candidates?.length || 0}`)

    // Try to extract image from response
    for (const candidate of response.candidates) {
      if (candidate.content && candidate.content.parts) {
        console.log(`   Parts count: ${candidate.content.parts.length}`)
        
        for (let i = 0; i < candidate.content.parts.length; i++) {
          const part = candidate.content.parts[i]
          
          // Check for image data
          if (part.inlineData && part.inlineData.mimeType) {
            console.log(`   Part ${i}: Found inlineData with mimeType: ${part.inlineData.mimeType}`)
            
            if (part.inlineData.mimeType.startsWith("image/")) {
              generatedImageData = part.inlineData.data
              console.log(`   ✅ Image data found! Size: ${generatedImageData?.length || 0} bytes`)
              break
            }
          }
          
          // Check for text (sometimes model returns text instead)
          if (part.text) {
            console.log(`   Part ${i}: Found text response: ${part.text.substring(0, 200)}...`)
            // If we got text, the model might not be returning images
            // This could indicate the model doesn't support image generation in this context
          }
        }
      }
      
      if (generatedImageData) break
    }

    // If no image found, check if there's text that might explain why
    if (!generatedImageData) {
      // Try to get any text from the response for better error message
      let textResponse = ""
      try {
        textResponse = response.text()
        if (textResponse) {
          console.error(`   Response text: ${textResponse.substring(0, 300)}`)
        }
      } catch (e) {
        // text() might fail if there's no text content
      }
      
      throw new Error(
        `No image data returned from Gemini. Response structure: ${JSON.stringify({
          hasCandidates: !!response.candidates,
          candidatesCount: response.candidates?.length || 0,
          firstCandidateKeys: response.candidates?.[0] ? Object.keys(response.candidates[0]) : [],
          textPreview: textResponse.substring(0, 200) || "No text response"
        })}`
      )
    }

    const outFile = path.join(outputDir, `decorated_${imageFile}`)
    fs.writeFileSync(outFile, Buffer.from(generatedImageData, "base64"))

    console.log(`✅ Decorated ${env}/${imageFile} → ${outFile}`)
  } catch (err) {
    console.error(`❌ Error on ${env}/${imageFile}:`, err.message)
  }
}

async function processAll() {
  // Get the next generation number
  const generationNumber = getNextGenerationNumber()
  console.log(`🎨 Starting generation #${generationNumber} for all environment images...`)

  const tasks = []

  for (const env of environments) {
    const folderPath = `./images/${env}`
    if (!fs.existsSync(folderPath)) {
      console.warn(`⚠️ Folder not found: ${folderPath}`)
      continue
    }

    const files = fs
      .readdirSync(folderPath)
      .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))

    if (files.length === 0) {
      console.warn(`⚠️ No images found in ${folderPath}`)
      continue
    }

    for (const file of files) {
      tasks.push(decorateImage(env, file, generationNumber))
    }
  }

  await Promise.all(tasks)
  console.log(`✅ All environment images decorated successfully in generation #${generationNumber}!`)
}

processAll()
