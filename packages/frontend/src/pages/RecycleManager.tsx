import { useQuery } from '@tanstack/react-query';
import { recycleApi } from '../services/api';
import ItemIcon from '../components/ItemIcon';

export default function RecycleManager() {
  const { data: rules = [], isLoading: rulesLoading } = useQuery({
    queryKey: ['recycle-rules'],
    queryFn: recycleApi.getAll,
  });

  if (rulesLoading) return <div className="p-4">Loading...</div>;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Recycle Rules
          </h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-400">
            Manage item recycling rules
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6">
        {rules.map((rule) => (
          <div key={rule.id} className="card">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Input a sinistra */}
              <div className="flex-shrink-0">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Recycle:
                </p>
                <div
                  className="flex flex-col items-center gap-2 p-4
                    bg-red-50 dark:bg-red-900/20 rounded-lg border-2
                    border-red-200 dark:border-red-700"
                >
                  <ItemIcon
                    iconUrl={rule.recyclableItem?.iconUrl}
                    name={rule.recyclableItem?.name || 'Unknown'}
                    size="lg"
                  />
                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {rule.recyclableItem?.name || 'Unknown'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Freccia centrale */}
              <div className="flex items-center justify-center">
                <div className="text-3xl text-gray-400">→</div>
              </div>

              {/* Output a destra */}
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Yields:
                </p>
                <div className="flex flex-wrap gap-3">
                  {rule.outputs?.map((output) => (
                    <div
                      key={output.id}
                      className="flex flex-col items-center gap-2 p-3
                        bg-gray-50 dark:bg-gray-800 rounded-lg border
                        border-gray-200 dark:border-gray-700"
                    >
                      <ItemIcon
                        iconUrl={output.outputItem?.iconUrl}
                        name={output.outputItem?.name || 'Unknown'}
                        size="md"
                      />
                      <div className="text-center">
                        <p className="text-xs font-medium text-gray-900 dark:text-white">
                          {output.outputItem?.name || 'Unknown'}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          x{output.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
