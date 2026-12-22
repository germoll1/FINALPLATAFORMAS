import React from "react";
import { useForm } from "react-hook-form";
import Modal from "react-bootstrap/Modal";
import Button from "../atoms/Button";
import { labels } from "../../services/api";
export const categories = ["geografia", "musica", "cine", "filosofia"];
export default function QuestionForm({ question, close, save, busy }) {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      category: question.category || "geografia",
      text: question.text || "",
      points: question.points || 1,
      options: question.options || ["", "", "", ""],
      correct: String(question.correct ?? 0),
      active: question.active ?? true,
    },
  });
  async function submit(values) {
    const data = {
      ...values,
      correct: Number(values.correct),
      points: Number(values.points),
    };
    if (await save({ id: question.id, data })) close();
  }
  return (
    <Modal show onHide={close} centered scrollable aria-labelledby="edit-title">
      <Modal.Header closeButton>
        <Modal.Title id="edit-title">
          {question.id ? "Editar pregunta" : "Nueva pregunta"}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form id="question-form" onSubmit={handleSubmit(submit)}>
          <label>
            Categoría
            <select className="form-select" {...register("category")}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {labels[c]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Pregunta
            <textarea
              className="form-control"
              required
              minLength={5}
              maxLength={500}
              {...register("text")}
            />
          </label>
          <label>
            Puntaje
            <input
              className="form-control"
              type="number"
              min="1"
              max="100"
              required
              {...register("points")}
            />
          </label>
          <fieldset>
            <legend className="h6">
              Completá las cuatro opciones y marcá la correcta
            </legend>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="option-edit">
                <input
                  type="radio"
                  required
                  aria-label={"Correcta " + (i + 1)}
                  value={String(i)}
                  {...register("correct")}
                />
                <input
                  required
                  className="form-control"
                  aria-label={"Opción " + (i + 1)}
                  maxLength={250}
                  {...register("options." + i)}
                />
              </div>
            ))}
          </fieldset>
          <label className="check-label mt-3">
            <input type="checkbox" {...register("active")} />
            Habilitada para jugar en español
          </label>
        </form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={close}>
          Cancelar
        </Button>
        <Button form="question-form" type="submit" disabled={busy}>
          Guardar pregunta
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
