import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import SharedItemCard from "./SharedItemCard";

export default function DraggableSharedGrid({ items, userEmail, onShare, onEdit, onDelete, onReorder }) {
  const handleDragEnd = (result) => {
    if (!result.destination) return;
    if (result.source.index === result.destination.index) return;
    const reordered = Array.from(items);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    onReorder(reordered);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="shared-grid" direction="horizontal">
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {items.map((item, index) => (
              <Draggable key={item.id} draggableId={item.id} index={index}>
                {(dragProv, dragSnap) => (
                  <div
                    ref={dragProv.innerRef}
                    {...dragProv.draggableProps}
                    {...dragProv.dragHandleProps}
                    style={{
                      ...dragProv.draggableProps.style,
                      transition: dragSnap.isDragging
                        ? "none"
                        : dragProv.draggableProps.style?.transition || "transform 0.18s cubic-bezier(0.2,0,0,1)",
                    }}
                    className={dragSnap.isDragging ? "z-50 rotate-[2deg] scale-[1.04]" : ""}
                  >
                    <SharedItemCard
                      item={item}
                      userEmail={userEmail}
                      onShare={onShare}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}