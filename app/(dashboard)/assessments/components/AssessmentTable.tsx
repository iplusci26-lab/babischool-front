
"use client";

import {
  Pencil,
  Trash2,
  Eye,
  Send,
} from "lucide-react";

import DataTable, {
  DataTableColumn,
} from "@/components/data-table/DataTable";

import StatusBadge from "@/components/data-table/StatusBadge";
import ActionMenu from "@/components/data-table/ActionMenu";

import {
  Assessment,
  ASSESSMENT_STATUS_COLORS,
  ASSESSMENT_TYPE_LABELS,
} from "../types";

// ==========================================================
// PROPS
// ==========================================================

interface AssessmentTableProps {

  assessments: Assessment[];

  loading: boolean;

  onView: (
    assessment: Assessment
  ) => void;

  onEdit: (
    assessment: Assessment
  ) => void;

  onDelete: (
    assessment: Assessment
  ) => void;

  onPublish: (
    assessment: Assessment
  ) => void;

  currentPage: number;

  totalPages: number;

  totalItems: number;

  onPageChange: (
    page: number
  ) => void;

}

// ==========================================================
// FORMAT DATE
// ==========================================================

function formatDate(date?: string | null) {

  if (!date) {
    return "-";
  }

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

}

// ==========================================================
// COMPONENT
// ==========================================================

export default function AssessmentTable({

  assessments,

  loading,

  onView,

  onEdit,

  onDelete,

  onPublish,

  currentPage,

  totalPages,

  totalItems,

  onPageChange,

}: AssessmentTableProps) {

  // ========================================================
  // COLUMNS
  // ========================================================

  const columns: DataTableColumn<Assessment>[] = [

    {
      key: "title",

      title: "Évaluation",

      render: (assessment) => (

        <div>

          <h2 className="font-semibold text-black">

            {
              ASSESSMENT_TYPE_LABELS[
                assessment.assessment_type
              ]
            }

          </h2>

          <p className="text-sm text-gray-400">

            Enregistré le {formatDate(assessment.created_at)}

          </p>

        </div>

      ),
    },

    {
      key: "classroom_name",

      title: "Classe",
    },

    {
      key: "subject_name",

      title: "Matière",
    },

    {
      key: "teacher_name",

      title: "Enseignant",

      render: (assessment) => (

        <span>

          {assessment.teacher_name}

        </span>

      ),
    },

    {
      key: "date_assessment",

      title: "Date évaluation",

      render: (assessment) => (

        formatDate(assessment.date_assessment)

      ),
    },

    {
      key: "weight",

      title: "Coef.",

      className: "text-center",

      render: (assessment) => (

        <span className="font-semibold">

          {assessment.weight}

        </span>

      ),
    },

    {
      key: "max_score",

      title: "Note",

      className: "text-center",

      render: (assessment) => (

        <span>

          /{parseFloat(String(assessment.max_score))}

        </span>

      ),
    },

    {
      key: "status",

      title: "Statut",

      render: (assessment) => (

        <StatusBadge

          label={assessment.status_label}

          color={
            ASSESSMENT_STATUS_COLORS[
              assessment.status
            ]
          }

        />

      ),
    },

    {
      key: "actions",

      title: "Action",

      render: (assessment) => (

        <ActionMenu

          actions={[

            {
              label: "Voir",

              icon: <Eye size={16} />,

              onClick: () => onView(assessment),
            },

            {
              label: "Modifier",

              icon: <Pencil size={16} />,

              onClick: () => onEdit(assessment),
            },

            ...(assessment.can_publish

              ? [
                  {
                    label: "Publier",

                    icon: <Send size={16} />,

                    onClick: () => onPublish(assessment),
                  },
                ]

              : []),

            {
              label: "Supprimer",

              icon: <Trash2 size={16} />,

              danger: true,

              onClick: () => onDelete(assessment),
            },

          ]}

        />

      ),
    },

  ];

  // ========================================================
  // RENDER
  // ========================================================

  return (

    <DataTable

      columns={columns}

      data={assessments}

      loading={loading}

      emptyMessage="Aucune évaluation trouvée."

      currentPage={currentPage}

      totalPages={totalPages}

      totalItems={totalItems}

      onPageChange={onPageChange}

    />

  );

}
