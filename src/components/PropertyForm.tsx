"use client";

import { useMemo, useState, useTransition } from "react";
import { Languages } from "lucide-react";
import { savePropertyAction, translateSpanishAction } from "@/app/actions";
import { locales, localeLabels, type Locale } from "@/lib/locales";
import { provinces, zones, type PropertyRecord } from "@/lib/catalog";
import type { PropertyTranslation } from "@/lib/catalog";

const fallbackImage = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1300&q=80";

function emptyTranslations(property?: PropertyRecord) {
  return Object.fromEntries(
    locales.map((locale) => [
      locale,
      property?.translations[locale] ?? {
        title: "",
        summary: "",
        description: "",
      },
    ]),
  ) as Record<Locale, PropertyTranslation>;
}

export function PropertyForm({ property, locale }: { property?: PropertyRecord; locale: Locale }) {
  const [imagesText, setImagesText] = useState((property?.images ?? [fallbackImage]).join("\n"));
  const [coverImage, setCoverImage] = useState(property?.coverImage ?? fallbackImage);
  const [selectedPhotoCount, setSelectedPhotoCount] = useState(0);
  const [translations, setTranslations] = useState(emptyTranslations(property));
  const [translationError, setTranslationError] = useState("");
  const [isPending, startTransition] = useTransition();
  const images = useMemo(
    () =>
      imagesText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    [imagesText],
  );
  const photoLimitReached = images.length + selectedPhotoCount > 10;

  function updateTranslation(item: Locale, key: keyof PropertyTranslation, value: string) {
    setTranslations((current) => ({
      ...current,
      [item]: {
        ...current[item],
        [key]: value,
      },
    }));
  }

  function translateFromSpanish() {
    setTranslationError("");
    startTransition(async () => {
      try {
        const result = await translateSpanishAction(translations.es);
        setTranslations((current) => ({
          ...current,
          ...result,
          es: current.es,
        }));
      } catch {
        setTranslationError("No se pudo traducir ahora. Revisa la clave/API o intenta de nuevo.");
      }
    });
  }

  return (
    <form action={savePropertyAction} className="admin-panel form-grid">
      <input type="hidden" name="id" value={property?.id ?? ""} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="coverImage" value={coverImage} />

      <div className="field">
        <label>Slug URL</label>
        <input className="input" name="slug" defaultValue={property?.slug ?? ""} placeholder="casa-en-escazu" />
      </div>
      <div className="field">
        <label>Estado</label>
        <select className="select" name="status" defaultValue={property?.status ?? "active"}>
          <option value="active">Activa</option>
          <option value="inactive">Inactiva</option>
        </select>
      </div>
      <div className="field">
        <label>Provincia</label>
        <select className="select" name="province" defaultValue={property?.province ?? "san-jose"}>
          {provinces.map((province) => (
            <option key={province.slug} value={province.slug}>
              {province.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Zona</label>
        <select className="select" name="zone" defaultValue={property?.zone ?? "valle-central"}>
          {zones.map((zone) => (
            <option key={`${zone.province}-${zone.slug}`} value={zone.slug}>
              {zone.name} ({provinces.find((province) => province.slug === zone.province)?.name})
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Tipo</label>
        <select className="select" name="type" defaultValue={property?.type ?? "house"}>
          <option value="house">Casa</option>
          <option value="lot">Lote</option>
          <option value="farm">Finca</option>
        </select>
      </div>
      <div className="field">
        <label>Precio en colones</label>
        <input className="input" name="price" type="number" defaultValue={property?.price ?? 0} />
      </div>
      <div className="field">
        <label>Area m2</label>
        <input className="input" name="areaM2" type="number" defaultValue={property?.areaM2 ?? 0} />
      </div>
      <div className="field">
        <label>Habitaciones</label>
        <input className="input" name="bedrooms" type="number" defaultValue={property?.bedrooms ?? 0} />
      </div>
      <div className="field">
        <label>Banos</label>
        <input className="input" name="bathrooms" type="number" defaultValue={property?.bathrooms ?? 0} />
      </div>
      <label className="field">
        <span>Destacada en carrusel</span>
        <input name="featured" type="checkbox" defaultChecked={property?.featured ?? true} />
      </label>

      <div className="field full">
        <label>Caracteristicas (una por linea)</label>
        <textarea className="textarea" name="features" defaultValue={(property?.features ?? []).join("\n")} />
      </div>

      <div className="field full">
        <label>Fotos existentes o por URL (maximo 10 en total)</label>
        <textarea className="textarea" name="images" value={imagesText} onChange={(event) => setImagesText(event.target.value)} />
      </div>

      <div className="field full">
        <label>Subir fotos nuevas</label>
        <input
          accept="image/*"
          className="input"
          multiple
          name="photoFiles"
          onChange={(event) => setSelectedPhotoCount(event.currentTarget.files?.length ?? 0)}
          type="file"
        />
        <span className={photoLimitReached ? "field-note warning" : "field-note"}>
          {images.length + selectedPhotoCount}/10 fotos seleccionadas. Las fotos nuevas se guardan en Supabase Storage al guardar.
        </span>
      </div>

      <div className="image-picker full">
        <label>Escoger foto de portada</label>
        {images.map((image) => (
          <label className="image-choice" key={image}>
            <input
              checked={coverImage === image}
              name="coverChoice"
              onChange={() => setCoverImage(image)}
              type="radio"
            />
            <img src={image} alt="Portada" />
            <span>{image}</span>
          </label>
        ))}
      </div>

      <div className="field full">
        <label>Enlace de YouTube opcional</label>
        <input
          className="input"
          name="youtubeUrl"
          defaultValue={property?.youtubeUrl ?? ""}
          placeholder="https://www.youtube.com/watch?v=..."
        />
      </div>

      <div className="locale-box full">
        <div className="row-actions">
          <strong>Contenido en espanol</strong>
          <button className="button-secondary" type="button" onClick={translateFromSpanish} disabled={isPending}>
            <Languages size={18} /> {isPending ? "Traduciendo..." : "Traducir con IA"}
          </button>
        </div>
        {translationError ? <p className="login-error">{translationError}</p> : null}
        <div className="field">
          <label>Titulo</label>
          <input
            className="input"
            name="title_es"
            value={translations.es.title}
            onChange={(event) => updateTranslation("es", "title", event.target.value)}
          />
        </div>
        <div className="field">
          <label>Resumen</label>
          <textarea
            className="textarea"
            name="summary_es"
            value={translations.es.summary}
            onChange={(event) => updateTranslation("es", "summary", event.target.value)}
          />
        </div>
        <div className="field">
          <label>Descripcion</label>
          <textarea
            className="textarea"
            name="description_es"
            value={translations.es.description}
            onChange={(event) => updateTranslation("es", "description", event.target.value)}
          />
        </div>
      </div>

      <div className="locale-tabs full">
        {locales
          .filter((item) => item !== "es")
          .map((item) => (
            <div className="locale-box" key={item}>
              <strong>{localeLabels[item]}</strong>
              <div className="field">
                <label>Titulo</label>
                <input
                  className="input"
                  name={`title_${item}`}
                  value={translations[item].title}
                  onChange={(event) => updateTranslation(item, "title", event.target.value)}
                />
              </div>
              <div className="field">
                <label>Resumen</label>
                <textarea
                  className="textarea"
                  name={`summary_${item}`}
                  value={translations[item].summary}
                  onChange={(event) => updateTranslation(item, "summary", event.target.value)}
                />
              </div>
              <div className="field">
                <label>Descripcion</label>
                <textarea
                  className="textarea"
                  name={`description_${item}`}
                  value={translations[item].description}
                  onChange={(event) => updateTranslation(item, "description", event.target.value)}
                />
              </div>
            </div>
          ))}
      </div>

      <div className="row-actions full">
        <button className="button" disabled={photoLimitReached} type="submit">
          Guardar propiedad
        </button>
      </div>
    </form>
  );
}
