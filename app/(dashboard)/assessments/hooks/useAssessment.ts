
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { api } from "@/lib/api";

import {
  Assessment,
  AssessmentFormData,
  AssessmentFilters,
  AssessmentSummary,
  Classroom,
  Subject,
  Term,
} from "../types";

// ==========================================================
// FORMULAIRE INITIAL
// ==========================================================

const INITIAL_FORM: AssessmentFormData = {
  classroom: "",
  classroom_group: "",
  subject: "",
  term: "",
  assessment_type: "",
  max_score: 20,
  weight: 1,
  date_assessment: "",
  category: "class",
};

// ==========================================================
// FILTRES INITIAUX
// ==========================================================

const INITIAL_FILTERS: AssessmentFilters = {
  search: "",
  classroom: "",
  subject: "",
  term: "",
  assessment_type: "",
};

// ==========================================================
// PAGINATION
// ==========================================================

const PAGE_SIZE = 10;

// ==========================================================
// SUMMARY INITIAL
// ==========================================================

const INITIAL_SUMMARY: AssessmentSummary = {
  total: 0,
  homework: 0,
  test: 0,
  exam: 0,
};

// ==========================================================
// EXTRACTION ERREUR
// ==========================================================

function getErrorMessage(
  error: any,
  fallback: string
): string {

  const data = error?.response?.data;

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (data?.non_field_errors) {
    return Array.isArray(data.non_field_errors)
      ? data.non_field_errors[0]
      : data.non_field_errors;
  }

  if (data && typeof data === "object") {

    const firstKey = Object.keys(data)[0];

    if (firstKey) {

      const value = data[firstKey];

      if (Array.isArray(value)) {
        return String(value[0] || fallback);
      }

      if (typeof value === "string") {
        return value;
      }
    }
  }

  return fallback;
}

// ==========================================================
// NORMALISATION LISTES
// ==========================================================

function normalizeApiList<T>(data: any): T[] {

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

// ==========================================================
// HOOK
// ==========================================================

export function useAssessment(
  category: "class" | "scheduled"
) {

  // ==========================================================
  // DONNÉES
  // ==========================================================

  const [assessments, setAssessments] =
    useState<Assessment[]>([]);

  const [classrooms, setClassrooms] =
    useState<Classroom[]>([]);

  const [subjects, setSubjects] =
    useState<Subject[]>([]);

  const [terms, setTerms] =
    useState<Term[]>([]);

  // ==========================================================
  // FORMULAIRE
  // ==========================================================

  const [form, setForm] =
    useState<AssessmentFormData>({
      ...INITIAL_FORM,
      category,
    });

  const [filters, setFilters] =
    useState<AssessmentFilters>(INITIAL_FILTERS);

  const [editingAssessment, setEditingAssessment] =
    useState<Assessment | null>(null);

  // ==========================================================
  // ÉTATS
  // ==========================================================

  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  // ==========================================================
  // PAGINATION
  // ==========================================================

  const [currentPage, setCurrentPage] = useState(1);

  const [totalItems, setTotalItems] = useState(0);

  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / PAGE_SIZE)
  );

  // ==========================================================
  // SUMMARY
  // ==========================================================

  const [summary, setSummary] =
    useState<AssessmentSummary>(INITIAL_SUMMARY);

  // ==========================================================
  // CHARGEMENT DES ÉVALUATIONS
  // ==========================================================

  const loadAssessments = useCallback(
    async (page = currentPage) => {

      try {

        setLoading(true);
        setError("");

        const response = await api.get(
          "/academics/assessments/",
          {
            params: {
              category,

              page,

              page_size: PAGE_SIZE,

              classroom:
                filters.classroom || undefined,

              subject:
                filters.subject || undefined,

              term:
                filters.term || undefined,

              assessment_type:
                filters.assessment_type || undefined,
            },
          }
        );

        const data = response.data;

        // --------------------------------------------------
        // ÉVALUATIONS DE LA PAGE
        // --------------------------------------------------

        setAssessments(
          normalizeApiList<Assessment>(
            data.results
          )
        );

        // --------------------------------------------------
        // TOTAL
        // --------------------------------------------------

        setTotalItems(
          data.count ?? 0
        );

        // --------------------------------------------------
        // SUMMARY FOURNI PAR LE BACKEND
        // --------------------------------------------------

        if (data.summary) {

          setSummary({
            total: data.summary.total ?? 0,
            homework: data.summary.homework ?? 0,
            test: data.summary.test ?? 0,
            exam: data.summary.exam ?? 0,
          });

        } else {

          // Compatibilité temporaire si l'ancien backend
          // ne renvoie pas encore le summary.

          setSummary({
            ...INITIAL_SUMMARY,
            total: data.count ?? 0,
          });

        }

      } catch (error: any) {

        console.error(
          "Erreur chargement évaluations :",
          error?.response?.data || error
        );

        const message = getErrorMessage(
          error,
          "Impossible de charger les évaluations."
        );

        setError(message);

        setAssessments([]);

        setTotalItems(0);

        setSummary(INITIAL_SUMMARY);

      } finally {

        setLoading(false);

      }

    },
    [
      category,
      currentPage,
      filters.classroom,
      filters.subject,
      filters.term,
      filters.assessment_type,
    ]
  );

  // ==========================================================
  // CHARGEMENT DES DONNÉES DE RÉFÉRENCE
  // Exécuté une seule fois au montage.
  // ==========================================================

  const loadReferenceData = useCallback(
    async () => {

      try {

        const [
          classroomsRes,
          subjectsRes,
          termsRes,
        ] = await Promise.all([

          api.get("/students/classrooms/"),

          api.get("/academics/subjects/"),

          api.get("/academics/terms/"),

        ]);

        setClassrooms(
          normalizeApiList<Classroom>(
            classroomsRes.data
          )
        );

        setSubjects(
          normalizeApiList<Subject>(
            subjectsRes.data
          )
        );

        setTerms(
          normalizeApiList<Term>(
            termsRes.data
          )
        );

      } catch (error: any) {

        console.error(
          "Erreur chargement données de référence :",
          error?.response?.data || error
        );

        setError(
          getErrorMessage(
            error,
            "Impossible de charger les classes, matières et périodes."
          )
        );

      }

    },
    []
  );

  // ==========================================================
  // FILTRES
  // ==========================================================

  const handleFiltersChange = (
    newFilters: AssessmentFilters
  ) => {

    setFilters(newFilters);

    setCurrentPage(1);

  };

  // ==========================================================
  // RESET
  // ==========================================================

  const resetForm = () => {

    setEditingAssessment(null);

    setForm({
      ...INITIAL_FORM,
      category,
    });

  };

  // ==========================================================
  // ÉDITION
  // ==========================================================

  const editAssessment = (
    assessment: Assessment
  ) => {

    setEditingAssessment(assessment);

    setForm({

      classroom: assessment.classroom,

      classroom_group:
        assessment.classroom_group ?? "",

      subject: assessment.subject,

      term: assessment.term,

      assessment_type:
        assessment.assessment_type,

      max_score: assessment.max_score,

      weight: assessment.weight,

      date_assessment:
        assessment.date_assessment,

      category,

    });

  };

  // ==========================================================
  // PAYLOAD
  // ==========================================================

  const buildPayload = () => {

    return {

      classroom: form.classroom,

      classroom_group:
        form.classroom_group
          ? form.classroom_group
          : null,

      subject: form.subject,

      term: form.term,

      assessment_type:
        form.assessment_type,

      max_score: form.max_score,

      weight: form.weight,

      date_assessment:
        form.date_assessment,

      category,

    };

  };

  // ==========================================================
  // CRÉATION / MODIFICATION
  // ==========================================================

  const saveAssessment = async (): Promise<boolean> => {

    try {

      setSubmitting(true);

      setError("");

      const payload = buildPayload();

      if (editingAssessment) {

        await api.patch(
          `/academics/assessments/${editingAssessment.id}/`,
          payload
        );

      } else {

        await api.post(
          "/academics/assessments/",
          payload
        );

      }

      resetForm();

      // Après une création ou modification,
      // actualiser la première page et les statistiques.

      setCurrentPage(1);

      await loadAssessments(1);

      return true;

    } catch (error: any) {

      console.error(
        "Erreur sauvegarde évaluation :",
        error?.response?.data || error
      );

      const message = getErrorMessage(
        error,
        editingAssessment
          ? "Impossible de modifier l'évaluation."
          : "Impossible de créer l'évaluation."
      );

      setError(message);

      return false;

    } finally {

      setSubmitting(false);

    }

  };

  // ==========================================================
  // PUBLICATION
  // ==========================================================

  const publishAssessment = async (
    id: string
  ) => {

    try {

      setError("");

      await api.post(
        `/academics/assessments/${id}/publish/`
      );

      await loadAssessments();

    } catch (error: any) {

      console.error(
        "Erreur publication :",
        error?.response?.data || error
      );

      setError(
        getErrorMessage(
          error,
          "Impossible de publier l'évaluation."
        )
      );

    }

  };

  // ==========================================================
  // SUPPRESSION
  // ==========================================================

  const deleteAssessment = async (
    id: string
  ) => {

    if (
      !confirm("Supprimer cette évaluation ?")
    ) {
      return;
    }

    try {

      setError("");

      await api.delete(
        `/academics/assessments/${id}/`
      );

      await loadAssessments();

    } catch (error: any) {

      console.error(
        "Erreur suppression :",
        error?.response?.data || error
      );

      setError(
        getErrorMessage(
          error,
          "Impossible de supprimer l'évaluation."
        )
      );

    }

  };

  // ==========================================================
  // FERMETURE ÉDITION
  // ==========================================================

  const closeEdition = () => {

    resetForm();

  };

  // ==========================================================
  // INITIALISATION DES DONNÉES DE RÉFÉRENCE
  // ==========================================================

  useEffect(() => {

    loadReferenceData();

  }, [loadReferenceData]);

  // ==========================================================
  // CHARGEMENT DES ÉVALUATIONS
  // ==========================================================

  useEffect(() => {

    loadAssessments();

  }, [loadAssessments]);

  // ==========================================================
  // RETURN
  // ==========================================================

  return {

    assessments,

    classrooms,

    subjects,

    terms,

    form,

    filters,

    summary,

    loading,

    submitting,

    error,

    editingAssessment,

    setForm,

    setFilters: handleFiltersChange,

    currentPage,

    totalPages,

    totalItems,

    setCurrentPage,

    editAssessment,

    saveAssessment,

    publishAssessment,

    deleteAssessment,

    resetForm,

    closeEdition,

    reload: loadAssessments,

  };

}
