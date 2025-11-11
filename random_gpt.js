import OpenAI, { toFile } from "openai"
import fs from "fs"
import path from "path"
import mime from "mime-types"
import dotenv from "dotenv"

dotenv.config()

const openai = new OpenAI({
  apiKey: "",
})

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
    id: "mesa-de-bilhar-e-jantar",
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
  { value: "stone", label: "Pedra" },
  { value: "leather", label: "Couro" },
]

const environments = [
  "kitchen",
  "bathroom",
  "living_room",
  "room",
  "living_room_and_kitchen",
  "empty",
]

function getComfortOptionsForEnvironment(env) {
  const envLower = env.toLowerCase()

  const environmentComfortMap = {
    kitchen: ["plants", "paintings", "sculptures", "mirrors"],
    bathroom: ["plants", "paintings", "sculptures", "mirrors"],
    living_room: [
      "plants",
      "paintings",
      "sculptures",
      "fireplace",
      "hometheater",
      "library",
      "mirrors",
      "adega",
      "bar",
      "frigobar",
      "mesa-de-bilhar-e-jantar",
    ],
    room: [
      "sculptures",
      "plants",
      "paintings",
      "aquarium",
      "hometheater",
      "mirrors",
      "frigobar",
    ],
    living_room_and_kitchen: [
      "plants",
      "paintings",
      "sculptures",
      "fireplace",
      "adega",
      "hometheater",
      "library",
      "mirrors",
      "bar",
      "frigobar",
      "mesa-de-bilhar-e-jantar",
    ],
    empty: ["plants", "paintings", "sculptures", "mirrors"],
  }

  const allowedIds =
    environmentComfortMap[envLower] || comfortOptions.map((item) => item.id)

  return comfortOptions.filter((option) => allowedIds.includes(option.id))
}

function getRandomElements(array, minCount, maxCount) {
  const count =
    Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount
  const shuffled = [...array].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

function generateRandomComfortOptions(env) {
  const allowedComfortOptions = getComfortOptionsForEnvironment(env)
  const maxComfortCount = Math.min(4, allowedComfortOptions.length)
  const selectedComfortOptions = getRandomElements(
    allowedComfortOptions,
    0,
    maxComfortCount
  )
  const comfortElements = selectedComfortOptions.map((item) => item.id)

  return {
    comfortElements,
    comfortElementsDetails: selectedComfortOptions.map((item) => ({
      id: item.id,
      label: item.label,
      emoji: item.emoji,
    })),
  }
}

function getNextGenerationNumber() {
  const outputBaseDir = path.resolve("./output_random")

  if (!fs.existsSync(outputBaseDir)) {
    return 1
  }

  const folders = fs
    .readdirSync(outputBaseDir, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => dirent.name)

  let maxNumber = 0
  for (const folder of folders) {
    const num = parseInt(folder, 10)
    if (!isNaN(num) && num > maxNumber) {
      maxNumber = num
    }
  }

  return maxNumber + 1
}

async function decorateImage(env, imageFile, generationNumber, quizDataForEnv) {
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
  you need fill all space to see fornitures in alll things and you cannot create any wall
    you cannot change any window or door of positions based on original image
    you need put tv in front of chairs or where the user be simple, and please this is one living room and kitchen so please separate the spaces and
    - Decoration style: rustic
    - Comfort elements: plants , paintings,sculptures${
      env === "room"
        ? ", hometheater,library and not put sofas only tv in ho"
        : env.includes("bath")
          ? " shower sector and other bathrooms things"
          : " one dinner table to eat with my famility too"
    }
     - Color palette: black and yellow
    - Textures: metal, wood, rock, leather
    ${
      env === "room"
        ? "need have one clothes cabinet"
        : env.includes("bath")
          ? "plaese i need one shower section and other things"
          : "one dinner table to eat with my famility too"
    }
    Keep the same proportions and layout of the original image — just redecorate it.
  `

  const structuralSection = `RESTRIÇÕES ESTRUTURAIS (NÃO ALTERAR):
- PAREDES, JANELAS e PORTAS devem ser preservadas integralmente (posições, dimensões, vãos, geometrias e perspectiva).
- Não criar, mover, remover ou redimensionar paredes, janelas ou portas.`

  const fullPrompt = `You are a professional decorator. Please decorate the image based on the prompt: ${prompt} and keep the same proportions and layout of the original image — just redecorate it. Observe: ${structuralSection}`

  const outputDir = path.resolve(`./output_random/${generationNumber}/${env}`)
  fs.mkdirSync(outputDir, { recursive: true })

  try {
    const imageUpload = await toFile(
      fs.createReadStream(imagePath),
      path.basename(imagePath),
      { type: mimeType }
    )

    const result = await openai.images.edit({
      model: "gpt-image-1",
      image: imageUpload,
      prompt: fullPrompt,
      size: "1024x1024",
    })

    const imageBase64 = result.data?.[0]?.b64_json

    if (!imageBase64) {
      throw new Error("No image data returned from OpenAI")
    }

    const outFile = path.join(outputDir, `decorated_${imageFile}`)
    fs.writeFileSync(outFile, Buffer.from(imageBase64, "base64"))

    console.log(`✅ Decorated ${env}/${imageFile} → ${outFile}`)
  } catch (err) {
    console.error(`❌ Error on ${env}/${imageFile}:`, err.message)
  }
}

async function generateSingleImage(env, imageFile) {
  console.log(`🎨 Generating single image for ${env}/${imageFile}...`)

  const generationNumber = getNextGenerationNumber()
  const generationDir = path.resolve(`./output_random/${generationNumber}`)
  fs.mkdirSync(generationDir, { recursive: true })

  const sharedQuizData = {
    selectedStyles: getRandomElements(styles, 1, 1),
    selectedColors: getRandomElements(colors, 0, 3),
    selectedTextures: getRandomElements(textures, 2, 2),
  }

  const sharedData = {
    decorationStyles: sharedQuizData.selectedStyles.map((item) => item.value),
    colorPalette: sharedQuizData.selectedColors.map((item) => item.value),
    textures: sharedQuizData.selectedTextures.map((item) => item.value),
    stylesDetails: sharedQuizData.selectedStyles.map((item) => ({
      value: item.value,
      label: item.label,
    })),
    colorsDetails: sharedQuizData.selectedColors.map((item) => ({
      value: item.value,
      label: item.label,
    })),
    texturesDetails: sharedQuizData.selectedTextures.map((item) => ({
      value: item.value,
      label: item.label,
    })),
  }

  console.log(`📋 Random quiz data generated:`)
  console.log(
    `   Colors: ${sharedData.colorPalette.length} - ${sharedData.colorsDetails
      .map((c) => c.label)
      .join(", ") || "None"}`
  )
  console.log(
    `   Styles: ${sharedData.decorationStyles.length} - ${sharedData.stylesDetails
      .map((s) => s.label)
      .join(", ") || "None"}`
  )
  console.log(
    `   Textures: ${sharedData.textures.length} - ${sharedData.texturesDetails
      .map((t) => t.label)
      .join(", ")}`
  )

  const envComfortData = generateRandomComfortOptions(env)

  const fullQuizData = {
    ...sharedData,
    comfortElements: envComfortData.comfortElements,
    comfortElementsDetails: envComfortData.comfortElementsDetails,
  }

  console.log(
    `   Comfort elements: ${fullQuizData.comfortElements.length} - ${fullQuizData.comfortElementsDetails
      .map((c) => c.label)
      .join(", ") || "None"}`
  )

  await decorateImage(env, imageFile, generationNumber, fullQuizData)

  const quizDataPath = path.join(generationDir, "quizData.json")
  const quizDataToSave = {
    [env]: fullQuizData,
  }
  fs.writeFileSync(quizDataPath, JSON.stringify(quizDataToSave, null, 2), "utf-8")
  console.log(`💾 Quiz data saved to: ${quizDataPath}`)
  console.log(`✅ Single image generation completed!`)
  console.log(`📁 Output folder: ${generationDir}`)
}

async function processAll() {
  const generationNumber = getNextGenerationNumber()

  console.log(
    `🎨 Starting generation #${generationNumber} for all environment images...`
  )

  const generationDir = path.resolve(`./output_random/${generationNumber}`)
  fs.mkdirSync(generationDir, { recursive: true })

  const sharedQuizData = {
    selectedStyles: getRandomElements(styles, 1, 1),
    selectedColors: getRandomElements(colors, 0, 3),
    selectedTextures: getRandomElements(textures, 2, 2),
  }

  const sharedData = {
    decorationStyles: sharedQuizData.selectedStyles.map((item) => item.value),
    colorPalette: sharedQuizData.selectedColors.map((item) => item.value),
    textures: sharedQuizData.selectedTextures.map((item) => item.value),
    stylesDetails: sharedQuizData.selectedStyles.map((item) => ({
      value: item.value,
      label: item.label,
    })),
    colorsDetails: sharedQuizData.selectedColors.map((item) => ({
      value: item.value,
      label: item.label,
    })),
    texturesDetails: sharedQuizData.selectedTextures.map((item) => ({
      value: item.value,
      label: item.label,
    })),
  }

  console.log(`📋 Shared quiz data generated:`)
  console.log(
    `   Colors: ${sharedData.colorPalette.length} - ${sharedData.colorsDetails
      .map((c) => c.label)
      .join(", ") || "None"}`
  )
  console.log(
    `   Styles: ${sharedData.decorationStyles.length} - ${sharedData.stylesDetails
      .map((s) => s.label)
      .join(", ") || "None"}`
  )
  console.log(
    `   Textures: ${sharedData.textures.length} - ${sharedData.texturesDetails
      .map((t) => t.label)
      .join(", ")}`
  )

  const allQuizData = {}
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

    const envComfortData = generateRandomComfortOptions(env)

    const fullQuizData = {
      ...sharedData,
      comfortElements: envComfortData.comfortElements,
      comfortElementsDetails: envComfortData.comfortElementsDetails,
    }

    allQuizData[env] = fullQuizData

    console.log(
      `   ${env}: ${fullQuizData.comfortElements.length} comfort elements - ${fullQuizData.comfortElementsDetails
        .map((c) => c.label)
        .join(", ") || "None"}`
    )

    for (const file of files) {
      tasks.push(decorateImage(env, file, generationNumber, fullQuizData))
    }
  }

  const quizDataPath = path.join(generationDir, "quizData.json")
  fs.writeFileSync(quizDataPath, JSON.stringify(allQuizData, null, 2), "utf-8")
  console.log(`💾 Quiz data saved to: ${quizDataPath}`)

  await Promise.all(tasks)
  console.log(
    `✅ All environment images decorated successfully in generation #${generationNumber}!`
  )
  console.log(`📁 Output folder: ${generationDir}`)
}

// processAll()
generateSingleImage("living_room_and_kitchen", "decorated_decorated_decorated_s7.jpg")
generateSingleImage("living_room_and_kitchen", "decorated_decorated_decorated_p1.jpg")
generateSingleImage("living_room_and_kitchen", "decorated_decorated_decorated_p3.jpg")

