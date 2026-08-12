import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:intl/intl.dart';

import '../controllers/analytics_controller.dart';

class AnalyticsScreen extends StatelessWidget {
  const AnalyticsScreen({super.key});

  Future<void> _pickDateRange(BuildContext context, AnalyticsController controller) async {
    final now = DateTime.now();
    final range = await showDateRangePicker(
      context: context,
      firstDate: DateTime(now.year - 2),
      lastDate: now,
      initialDateRange: controller.from != null && controller.to != null
          ? DateTimeRange(start: controller.from!, end: controller.to!)
          : null,
    );
    if (range != null) {
      await controller.setDateRange(range.start, range.end);
    }
  }

  @override
  Widget build(BuildContext context) {
    final controller = context.watch<AnalyticsController>();
    final dateFormat = DateFormat.yMMMd();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Analytics'),
        actions: [
          IconButton(
            icon: const Icon(Icons.date_range),
            onPressed: () => _pickDateRange(context, controller),
          ),
        ],
      ),
      body: controller.isLoading
          ? const Center(child: CircularProgressIndicator())
          : Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (controller.from != null && controller.to != null)
                    Text(
                      '${dateFormat.format(controller.from!)} - ${dateFormat.format(controller.to!)}',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  const SizedBox(height: 16),
                  SizedBox(
                    height: 220,
                    child: PieChart(
                      PieChartData(
                        sections: [
                          PieChartSectionData(
                            value: controller.summary.succeeded.toDouble(),
                            title: 'Succeeded',
                            color: Colors.green,
                          ),
                          PieChartSectionData(
                            value: controller.summary.failed.toDouble(),
                            title: 'Failed',
                            color: Colors.red,
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text('Success rate: ${(controller.summary.successRate * 100).toStringAsFixed(1)}%'),
                  Text('Total distributed: ${controller.summary.total}'),
                  if (controller.errorMessage != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 12),
                      child: Text(controller.errorMessage!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                    ),
                ],
              ),
            ),
    );
  }
}
