import { useCallback, useEffect, useState } from 'react';
import {
  ReactFlow,
  type Node,
  type Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  ConnectionMode,
  MarkerType,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, Loader2, Star } from 'lucide-react';
import type { CareerNode, NodeDialogData } from '../types';
import CareerNodeComponent from './CareerNodeComponent';
import NodeDialog from './NodeDialog';

const nodeTypes = {
  careerNode: CareerNodeComponent,
};

interface PathRecommendation {
  recommendedIds: string[];
  primaryRecommendation: string;
  reasoning: string;
  fitScore: number;
  matchedTraits: string[];
}

interface MindMapPanelProps {
  careerNodes: CareerNode[];
  currentPosition: string;
  onExpandNode: (nodeId: string) => void;
  onEditNode: (nodeId: string, newTitle: string) => void;
  onAskAboutNode: (nodeId: string, question: string) => Promise<unknown>;
  isLoading: boolean;
  sessionStarted: boolean;
  recommendation?: PathRecommendation | null;
  onSaveNote?: (question: string, answer: string, nodeTitle: string, tips?: string[], resources?: string[]) => Promise<void>;
}

const MindMapPanel = ({
  careerNodes,
  currentPosition,
  onExpandNode,
  onEditNode,
  onAskAboutNode,
  isLoading,
  sessionStarted,
  recommendation,
  onSaveNote,
}: MindMapPanelProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [dialogData, setDialogData] = useState<NodeDialogData | null>(null);
  const [showRecommendation, setShowRecommendation] = useState(false);

  const handleNodeAction = useCallback((node: CareerNode, type: 'expand' | 'edit' | 'ask') => {
    setDialogData({ node, type });
  }, []);

  // Convert career nodes to React Flow nodes
  useEffect(() => {
    if (careerNodes.length === 0) {
      setNodes([]);
      setEdges([]);
      return;
    }

    const recommendedIds = new Set(recommendation?.recommendedIds || []);
    const primaryId = recommendation?.primaryRecommendation || '';

    const flowNodes: Node[] = [];
    const flowEdges: Edge[] = [];
    const levelMap: Record<string, CareerNode[]> = {};

    // Group nodes by parent
    careerNodes.forEach((node) => {
      const parentId = node.parentId || 'root-null';
      if (!levelMap[parentId]) {
        levelMap[parentId] = [];
      }
      levelMap[parentId].push(node);
    });

    // Position nodes
    const positionNodes = (parentId: string | null, x: number, y: number, level: number) => {
      const key = parentId || 'root-null';
      const children = levelMap[key] || [];
      const spacing = Math.max(280, 350 - level * 20);
      const startX = x - ((children.length - 1) * spacing) / 2;

      children.forEach((node: CareerNode, index: number) => {
        const nodeX = startX + index * spacing;
        const nodeY = y;

        const isRecommended = recommendedIds.has(node.id) && node.id !== 'root';
        const isPrimary = node.id === primaryId && node.id !== 'root';

        flowNodes.push({
          id: node.id,
          type: 'careerNode',
          position: { x: nodeX, y: nodeY },
          data: {
            ...node,
            isRecommended,
            isPrimaryRecommendation: isPrimary,
            onExpand: () => handleNodeAction(node, 'expand'),
            onEdit: () => handleNodeAction(node, 'edit'),
            onAsk: () => handleNodeAction(node, 'ask'),
          },
        });

        if (parentId) {
          // Check if both parent and child are in the recommended path
          const isRecommendedEdge = recommendedIds.has(parentId) && recommendedIds.has(node.id);

          flowEdges.push({
            id: `${parentId}-${node.id}`,
            source: parentId,
            target: node.id,
            type: 'smoothstep',
            animated: true,
            style: isRecommendedEdge
              ? { stroke: '#10b981', strokeWidth: 3.5, filter: 'drop-shadow(0 0 6px rgba(16, 185, 129, 0.5))' }
              : { stroke: '#6366f1', strokeWidth: 2 },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: isRecommendedEdge ? '#10b981' : '#6366f1',
            },
          });
        }

        // Process children of this node
        positionNodes(node.id, nodeX, nodeY + 200, level + 1);
      });
    };

    positionNodes(null, 400, 50, 0);

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [careerNodes, setNodes, setEdges, handleNodeAction, recommendation]);

  const handleDialogClose = () => {
    setDialogData(null);
  };

  const handleDialogSubmit = async (action: string, value: string) => {
    if (!dialogData) return;

    if (action === 'expand') {
      onExpandNode(dialogData.node.id);
    } else if (action === 'edit') {
      onEditNode(dialogData.node.id, value);
    } else if (action === 'ask') {
      return await onAskAboutNode(dialogData.node.id, value);
    }
    
    setDialogData(null);
  };

  if (!sessionStarted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-full flex items-center justify-center"
      >
        <div className="text-center">
          <motion.div
            className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 flex items-center justify-center shadow-md"
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0],
            }}
            transition={{ repeat: Infinity, duration: 4 }}
          >
            <Map className="w-12 h-12 text-indigo-500" />
          </motion.div>
          <h3 className="text-2xl font-bold text-[var(--color-foreground)] mb-2">Your Career Mind Map</h3>
          <p className="text-[var(--color-muted)] max-w-md">
            Start your session to see your personalized career paths unfold here
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="h-full relative">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-4 left-4 z-10 flex items-center gap-3 px-4 py-2 rounded-xl bg-[var(--color-panel)]/80 backdrop-blur-xl border border-[var(--color-panel-border)] shadow-sm"
      >
        <Map className="w-5 h-5 text-indigo-500" />
        <span className="text-[var(--color-foreground)] font-medium">Career Mind Map</span>
        {currentPosition && (
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 text-xs">
            From: {currentPosition}
          </span>
        )}
      </motion.div>

      {/* AI Suggestion Toggle Button */}
      {recommendation && recommendation.reasoning && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowRecommendation(!showRecommendation)}
          className={`absolute top-4 right-4 z-10 flex items-center gap-2 px-4 py-2 rounded-xl backdrop-blur-xl border transition-all shadow-sm ${
            showRecommendation
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
              : 'bg-[var(--color-panel)]/80 border-[var(--color-panel-border)] text-[var(--color-foreground)] hover:border-emerald-500/30 hover:text-emerald-500'
          }`}
        >
          <Star className={`w-4 h-4 ${showRecommendation ? 'fill-emerald-500 text-emerald-500' : ''}`} />
          <span className="text-xs font-medium">AI Suggestion</span>
          {recommendation.fitScore && (
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 text-[10px] font-bold">
              {recommendation.fitScore}%
            </span>
          )}
        </motion.button>
      )}

      {/* Recommendation Banner */}
      <AnimatePresence>
        {showRecommendation && recommendation && recommendation.reasoning && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25 }}
            className="absolute top-16 right-4 z-10 max-w-xs"
          >
            <div className="p-4 rounded-2xl bg-[var(--color-background)]/95 backdrop-blur-xl border border-emerald-500/30 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <Star className="w-4 h-4 text-emerald-500 fill-emerald-500" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">AI Recommendation</p>
                    {recommendation.fitScore && (
                      <p className="text-[10px] text-[var(--color-muted)]">{recommendation.fitScore}% match</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setShowRecommendation(false)}
                  aria-label="Close AI recommendation"
                  className="w-6 h-6 rounded-lg bg-[var(--color-panel)] hover:bg-[var(--color-panel-border)] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-foreground)] border border-[var(--color-panel-border)] transition-colors"
                >
                  ×
                </button>
              </div>
              <p className="text-xs text-[var(--color-foreground)] opacity-90 leading-relaxed mb-2">{recommendation.reasoning}</p>
              {recommendation.matchedTraits && recommendation.matchedTraits.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {recommendation.matchedTraits.slice(0, 4).map((trait) => (
                    <span key={trait} className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-[10px]">
                      {trait}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-[var(--color-background)]/50 backdrop-blur-sm"
          >
            <motion.div
              className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] shadow-xl"
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
              <span className="text-[var(--color-foreground)]">Generating paths...</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* React Flow */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={1.5}
        className="bg-transparent"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="rgba(128, 128, 128, 0.2)"
        />
        <Controls
          className="!bg-[var(--color-panel)] !border-[var(--color-panel-border)] !rounded-xl overflow-hidden shadow-sm"
          showInteractive={false}
        />
      </ReactFlow>

      {/* Node Dialog */}
      <AnimatePresence>
        {dialogData && (
          <NodeDialog
            data={dialogData}
            onClose={handleDialogClose}
            onSubmit={handleDialogSubmit}
            onSaveNote={onSaveNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default MindMapPanel;
