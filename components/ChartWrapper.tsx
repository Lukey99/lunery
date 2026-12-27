import { GeneratedEvent } from "@/constants/types";
import { differenceInDays, parse } from "date-fns";
import React from "react";
import {
  Chart,
  Area,
  Line,
  VerticalAxis,
  HorizontalAxis,
} from "react-native-responsive-linechart";

const ChartWrapper = ({ event }: { event: GeneratedEvent }) => {
  const parseDate = (dateStr: string) => {
    return parse(dateStr, "dd/MM/yyyy", new Date());
  };
  // Trier les tâches par date
  const sortedTasks = [...event.tasks].sort(
    (a, b) => parseDate(a.dueDate).getTime() - parseDate(b.dueDate).getTime()
  );

  // Calculer le pourcentage de tâches terminées
  const completedTasks = event.tasks.filter(
    (task) => task.status === "completed"
  ).length;
  const completionPercentage = Math.round(
    (completedTasks / event.tasks.length) * 100
  );
  return (
    <Chart
      disableGestures={true}
      disableTouch={true}
      style={{ height: 125, width: "auto" }}
      padding={{ left: 0, bottom: 20, right: 0, top: 20 }}
      data={[
        // Point de départ à 0%

        {
          x: 0,
          y: 0,
        },
        // Points des tâches avec leur progression réelle
        ...sortedTasks.map((task, index) => {
          const tasksCompletedUntilNow = sortedTasks
            .slice(0, index + 1)
            .filter((t) => t.status === "completed").length;

          return {
            x: differenceInDays(
              parseDate(task.dueDate),
              parseDate(sortedTasks[0].dueDate)
            ),
            y: (tasksCompletedUntilNow * 100) / sortedTasks.length,
          };
        }),
        // Point final à 100% si toutes les tâches sont complétées
        {
          x: differenceInDays(
            parseDate(event.date),
            parseDate(sortedTasks[0].dueDate)
          ),
          y:
            completedTasks === sortedTasks.length
              ? 100
              : (completedTasks * 100) / sortedTasks.length,
        },
      ]}
      xDomain={{
        min: 0,
        max: differenceInDays(
          parseDate(event.date),
          parseDate(sortedTasks[0].dueDate)
        ),
      }}
      yDomain={{ min: 0, max: 100 }}
    >
      <VerticalAxis
        tickCount={5}
        theme={{
          labels: { formatter: (v) => `${v}%`, visible: false },
          ticks: { visible: false },
          grid: {
            stroke: { color: "rgba(168, 85, 247, 0.1)", width: 1 },
          },
          axis: { visible: false },
        }}
      />
      <HorizontalAxis
        tickCount={11}
        theme={{
          labels: {
            visible: false,
          },
          grid: {
            stroke: { color: "rgba(168, 85, 247, 0.1)", width: 0.5 },
          },
          ticks: { visible: false },
          axis: { visible: false },
        }}
      />

      {/* Lignes verticales pour toutes les dates clés */}
      {[
        // Point de départ
        { x: 0, y: 0 },
        // Points des tâches
        ...sortedTasks.map((task, index) => ({
          x: differenceInDays(
            parseDate(task.dueDate),
            parseDate(sortedTasks[0].dueDate)
          ),
          y: ((index + 1) * 100) / sortedTasks.length,
        })),
        // Point final
        {
          x: differenceInDays(
            parseDate(event.date),
            parseDate(sortedTasks[0].dueDate)
          ),
          y: 100,
        },
      ].map((point, index) => (
        <Line
          key={`vertical-${index}`}
          data={[
            { x: point.x, y: 0 },
            { x: point.x, y: point.y },
          ]}
          theme={{
            stroke: {
              color: "rgba(168, 85, 247, 0.2)",
              width: 1,
              dashArray: [4, 4],
            },
          }}
        />
      ))}

      {/* Dégradé sous la courbe estimée */}
      <Area
        data={[
          { x: 0, y: 0 },
          ...sortedTasks.map((task, index) => ({
            x: differenceInDays(
              parseDate(task.dueDate),
              parseDate(sortedTasks[0].dueDate)
            ),
            y: ((index + 1) * 100) / sortedTasks.length,
          })),
          {
            x: differenceInDays(
              parseDate(event.date),
              parseDate(sortedTasks[0].dueDate)
            ),
            y: 100,
          },
        ]}
        theme={{
          gradient: {
            from: { color: "#A855F7", opacity: 0.1 },
            to: { color: "#A855F7", opacity: 0.0 },
          },
        }}
        smoothing="cubic-spline"
      />

      {/* Courbe estimée */}
      <Line
        data={[
          { x: 0, y: 0 },
          ...sortedTasks.map((task, index) => ({
            x: differenceInDays(
              parseDate(task.dueDate),
              parseDate(sortedTasks[0].dueDate)
            ),
            y: ((index + 1) * 100) / sortedTasks.length,
          })),
          {
            x: differenceInDays(
              parseDate(event.date),
              parseDate(sortedTasks[0].dueDate)
            ),
            y: 100,
          },
        ]}
        theme={{
          stroke: { color: "rgba(168, 85, 247, 0.1)", width: 2 },
          scatter: {
            default: {
              width: 8,
              height: 8,
              rx: 4,
              color: "rgba(168, 85, 247, 0.2)",
            },
            selected: { color: "rgba(168, 85, 247, 0.2)" },
          },
        }}
        smoothing="cubic-spline"
      />

      {/* Dégradé sous la courbe réelle */}
      <Area
        data={[
          { x: 0, y: 0 },
          ...sortedTasks.map((task, index) => {
            const tasksCompletedUntilNow = sortedTasks
              .slice(0, index + 1)
              .filter((t) => t.status === "completed").length;

            return {
              x: differenceInDays(
                parseDate(task.dueDate),
                parseDate(sortedTasks[0].dueDate)
              ),
              y: (tasksCompletedUntilNow * 100) / sortedTasks.length,
            };
          }),
          {
            x: differenceInDays(
              parseDate(event.date),
              parseDate(sortedTasks[0].dueDate)
            ),
            y:
              completedTasks === sortedTasks.length
                ? 100
                : (completedTasks * 100) / sortedTasks.length,
          },
        ]}
        theme={{
          gradient: {
            from: { color: "#A855F7", opacity: 0.4 },
            to: { color: "#A855F7", opacity: 0.0 },
          },
        }}
        smoothing="cubic-spline"
      />

      {/* Courbe réelle */}
      <Line
        theme={{
          stroke: { color: "#A855F7", width: 2 },
          scatter: {
            default: { width: 8, height: 8, rx: 4, color: "#A855F7" },
            selected: { color: "#A855F7" },
          },
        }}
      />
    </Chart>
  );
};

export default ChartWrapper;
