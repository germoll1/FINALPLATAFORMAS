import React, { useState } from "react";
import { Page, Back, Message, Loading } from "../components/UI";
import Button from "../components/atoms/Button";
import ConfirmModal from "../components/organisms/ConfirmModal";
import QuestionForm, { categories } from "../components/organisms/QuestionForm";
import { useModal } from "../hooks/useModal";
import { useQuestions } from "../hooks/useQuestions";
import { labels } from "../services/api";
export default function Admin() {
  const { data, loading, error, busy, save, remove, importBank } =
    useQuestions();
  const editor = useModal(),
    deletion = useModal();
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("geografia");
  const filtered = (data || []).filter(
    (q) =>
      (!category || q.category === category) &&
      q.text.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <Page title="Administrar preguntas">
      <div className="d-flex gap-3 align-items-baseline flex-wrap">
        <Button onClick={() => editor.open({})}>Nueva pregunta</Button>
        <Back />
      </div>
      <section className="editor-card my-4">
        <h2>Importar preguntas</h2>
        <p>
          Revisá y traducí los borradores antes de habilitarlos. Filosofía
          utiliza el banco local.
        </p>
        <label>
          Categoría externa
          <select
            className="form-select"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          >
            {categories.slice(0, 3).map((c) => (
              <option key={c} value={c}>
                {labels[c]}
              </option>
            ))}
          </select>
        </label>
        <Button disabled={busy} onClick={() => importBank(source)}>
          Importar 10 preguntas
        </Button>
        <p className="small mt-3">
          <a href="https://opentdb.com/">Open Trivia DB</a> ·{" "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">
            CC BY-SA 4.0
          </a>
        </p>
      </section>
      <h2>Banco de preguntas ({filtered.length})</h2>
      <div className="filters">
        <label>
          Categoría
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Todas</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {labels[c]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Buscar
          <input
            className="form-control"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      <Message>{error}</Message>
      {loading && <Loading />}
      <div className="question-list">
        {filtered.map((q) => (
          <article className="editor-card" key={q.id}>
            <small>
              {labels[q.category]} · {q.active ? "Activa" : "Borrador"} ·
              Puntaje {q.points}
            </small>
            <h3 className="h5 my-3">{q.text}</h3>
            <p>Correcta: {q.options[q.correct]}</p>
            <Button variant="outline-primary" onClick={() => editor.open(q)}>
              Editar
            </Button>{" "}
            <Button variant="outline-danger" onClick={() => deletion.open(q)}>
              Eliminar
            </Button>
          </article>
        ))}
      </div>
      {editor.show && (
        <QuestionForm
          question={editor.value}
          save={save}
          close={editor.close}
          busy={busy}
        />
      )}
      <ConfirmModal
        {...deletion}
        title="Eliminar pregunta"
        label="Eliminar definitivamente"
        busy={busy}
        confirm={async () => {
          if (await remove(deletion.value.id)) deletion.close();
        }}
      >
        <p>{deletion.value?.text}</p>Se eliminará del banco de forma definitiva.
        Las partidas anteriores conservarán sus resultados.
      </ConfirmModal>
      <Back />
    </Page>
  );
}
