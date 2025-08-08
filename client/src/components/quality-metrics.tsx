import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface QualityMetricsProps {
  metrics: {
    performance: number;
    design: number;
    gameplay: number;
    polish: number;
    overall: number;
  };
  milestones: Array<{
    name: string;
    progress: number;
    agent: string;
    status: 'pending' | 'in-progress' | 'complete';
  }>;
}

export default function QualityMetrics({ metrics, milestones }: QualityMetricsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return 'bg-green-500';
      case 'in-progress': return 'bg-agent-maya';
      case 'pending': return 'bg-slate-600';
      default: return 'bg-slate-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete': return 'fas fa-check';
      case 'in-progress': return 'fas fa-spinner fa-pulse';
      case 'pending': return 'fas fa-clock';
      default: return 'fas fa-circle';
    }
  };

  const getAgentColor = (agent: string) => {
    const colorMap: Record<string, string> = {
      'Maya Chen': '#F59E0B',
      'Alex Rodriguez': '#3B82F6',
      'Sam Park': '#10B981',
      'Riley Kim': '#8B5CF6',
      'Jordan Taylor': '#EF4444',
      'Casey Williams': '#F97316',
    };
    return colorMap[agent] || '#6B7280';
  };

  return (
    <div className="space-y-6">
      {/* Overall Quality Score */}
      <div className="text-center p-6 bg-slate-800 rounded-xl border border-slate-600">
        <div className="text-4xl font-bold text-white mb-2">
          {metrics.overall}/10
        </div>
        <p className="text-slate-400">Overall Quality Score</p>
        <div className="mt-4">
          <Progress value={metrics.overall * 10} className="h-3" />
        </div>
      </div>

      {/* Quality Breakdown */}
      <div className="space-y-4">
        <h4 className="font-medium text-white">Quality Breakdown</h4>
        
        {[
          { name: 'Performance', value: metrics.performance, icon: 'fas fa-tachometer-alt' },
          { name: 'Design', value: metrics.design, icon: 'fas fa-palette' },
          { name: 'Gameplay', value: metrics.gameplay, icon: 'fas fa-gamepad' },
          { name: 'Polish', value: metrics.polish, icon: 'fas fa-gem' },
        ].map((metric) => (
          <div key={metric.name} className="bg-slate-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <i className={`${metric.icon} text-slate-400`} />
                <span className="text-sm text-slate-300">{metric.name}</span>
              </div>
              <span className="text-sm font-medium text-white">{metric.value}/10</span>
            </div>
            <Progress value={metric.value * 10} className="h-2" />
          </div>
        ))}
      </div>

      {/* Development Milestones */}
      <div className="space-y-4">
        <h4 className="font-medium text-white">Development Progress</h4>
        
        <div className="space-y-3">
          {milestones.map((milestone, index) => (
            <div key={index} className="bg-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getStatusColor(milestone.status)}`}>
                    <i className={`${getStatusIcon(milestone.status)} text-white text-xs`} />
                  </div>
                  <span className="text-sm text-white">{milestone.name}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant="outline" 
                    className="text-xs"
                    style={{ 
                      borderColor: getAgentColor(milestone.agent),
                      color: getAgentColor(milestone.agent)
                    }}
                  >
                    {milestone.agent.split(' ')[0]}
                  </Badge>
                  {milestone.status !== 'pending' && (
                    <span className="text-xs text-slate-400">
                      {milestone.progress}%
                    </span>
                  )}
                </div>
              </div>
              
              {milestone.status !== 'pending' && (
                <Progress value={milestone.progress} className="h-1 mt-2" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Quality Checklist */}
      <div className="space-y-4">
        <h4 className="font-medium text-white">Quality Checklist</h4>
        
        <div className="bg-slate-800 rounded-lg p-4 space-y-2">
          {[
            { item: '60fps Performance', complete: metrics.performance >= 8 },
            { item: 'Mobile Optimized', complete: metrics.performance >= 7 },
            { item: 'Touch Controls', complete: metrics.gameplay >= 7 },
            { item: 'Visual Polish', complete: metrics.design >= 7 },
            { item: 'Audio Feedback', complete: metrics.polish >= 6 },
            { item: 'Bug-free Experience', complete: metrics.overall >= 8 },
          ].map((check, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className={`w-4 h-4 rounded-sm flex items-center justify-center ${check.complete ? 'bg-green-500' : 'bg-slate-600'}`}>
                {check.complete && <i className="fas fa-check text-white text-xs" />}
              </div>
              <span className={`text-sm ${check.complete ? 'text-white' : 'text-slate-400'}`}>
                {check.item}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
