# UI 和响应式测试报告

## 验证范围

- 桌面 1280/1440、平板 768/960、手机 390，浅色与深色模式。

## 结果

- layout.spec.ts：390/768/960/1280 四档视口页面无横向溢出（通过）。
- a11y.spec.ts：axe WCAG AA 在浅色/深色下对首页、课程、练习、考试、题库、Lab、学习记录、资源中心全部通过。
- contrast-states.spec.ts：深色按钮 hover、主题选中、焦点状态、Mermaid SVG 文字与连线对比度通过。
- theme-visual.spec.ts：46 张桌面/手机、浅色/深色截图全部通过。
- course 卡片新增学习目标、前置与相关课程链接，布局与跳转正常（course.spec.ts 通过）。

真实执行：npm run test:e2e 132/132、npm run test:visual 46/46 通过。
