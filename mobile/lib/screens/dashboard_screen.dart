import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../controllers/analytics_controller.dart';
import 'post_creator_screen.dart';
import 'analytics_screen.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<AnalyticsController>().load();
    });
  }

  @override
  Widget build(BuildContext context) {
    final analytics = context.watch<AnalyticsController>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Dashboard'),
        actions: [
          IconButton(
            icon: const Icon(Icons.bar_chart),
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute(builder: (_) => const AnalyticsScreen()),
            ),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: analytics.load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Row(
              children: [
                Expanded(child: _StatCard(label: 'Total posts', value: analytics.summary.total.toString())),
                const SizedBox(width: 12),
                Expanded(child: _StatCard(label: 'Succeeded', value: analytics.summary.succeeded.toString())),
                const SizedBox(width: 12),
                Expanded(child: _StatCard(label: 'Failed', value: analytics.summary.failed.toString())),
              ],
            ),
            const SizedBox(height: 24),
            Text('Recent posts', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            if (analytics.isLoading)
              const Padding(padding: EdgeInsets.all(24), child: Center(child: CircularProgressIndicator()))
            else if (analytics.summary.total == 0)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 24),
                child: Center(child: Text('No posts yet — tap + to create one')),
              ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        key: const Key('createPostFab'),
        onPressed: () => Navigator.of(context).push(
          MaterialPageRoute(builder: (_) => const PostCreatorScreen()),
        ),
        child: const Icon(Icons.add),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String label;
  final String value;

  const _StatCard({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Text(value, style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 4),
            Text(label, style: Theme.of(context).textTheme.bodySmall, textAlign: TextAlign.center),
          ],
        ),
      ),
    );
  }
}
