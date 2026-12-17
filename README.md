<div align="center">

# PROM-STN

---

### Physics-guided state transition network for life cycle resilience of RC bridge piers under sequences of earthquakes and flood-induced scour

<a href="https://twakjira.github.io/PROM-STN/" target="_blank" rel="noopener noreferrer"><img alt="Project page" src="https://img.shields.io/badge/PROJECT-PAGE-blue?style=for-the-badge"></a>
<img alt="Paper under review" src="https://img.shields.io/badge/PAPER-UNDER%20REVIEW-red?style=for-the-badge">
<a href="#data"><img alt="Data sources" src="https://img.shields.io/badge/DATA-SOURCES-brightgreen?style=for-the-badge"></a>

<a href="https://www.ai4riselab.com" target="_blank" rel="noopener noreferrer">Tadesse G. Wakjira</a>

*Under Review*

</div>

---

## Overview

PROM-STN is a physics guided reduced order model based state transition network for reinforced concrete bridge piers on pile groups under sequences of earthquakes and floods. For each earthquake, a reduced order model of the pier is integrated over the ground motion for 1,296 parameter combinations, and a neural network weights the simulations according to the pier parameters, the scour depth, and the damage accumulated in previous events. The predicted state is passed to the next event, so that a complete service life with delayed repair is simulated in seconds.

<p align="center"><img src="docs/assets/fig07_architecture.jpg" width="820" alt="Architecture of the proposed PROM-STN"></p>

The error of the ductility demand is 44% below the most accurate of eight baseline models for unseen piers and 51% below for longer sequences, with a coefficient of determination of 0.985. In 120,000 simulated service lives, delaying the repair of slight and moderate damage by ten years increased the mean loss of functionality by 4% compared with immediate repair, and never repairing such damage increased the loss by 12%.

The result tables and an interactive figure viewer are on the <a href="https://twakjira.github.io/PROM-STN/" target="_blank" rel="noopener noreferrer">project page</a>.

## Status

The code, the trained model, and the simulated sequences will be released on acceptance.

## Architectural contributions

| | Element |
|---|---|
| M1 | Numerical model. A circular column on a pile cap with a pile group on nonlinear soil springs, validated against experimental results from a full scale shake table test and cyclic tests of pile groups. |
| M2 | Sequence dataset. 3,445 sequences with 9,056 earthquakes and 5,227 floods, each analyzed in one model with the damage and scour of previous events included. |
| M3 | Reduced order model simulations. A model of the pier with two coordinates is integrated over each ground motion for a grid of 1,296 parameter combinations. |
| M4 | Neural network. The network weights the simulations according to the pier parameters, the scour depth, and the initial damage state, then corrects the weighted average. |
| M5 | Outputs. Mean and dispersion of the ductility demand, period after the event, residual drift, and a collapse probability with a column mechanism and a foundation mechanism. |
| M6 | Recursive prediction. The predicted state is used as the input of the next event, and the period cannot decrease without repair. |

## Results

One step prediction. Error is the RMSE of the logarithmic ductility demand, and lower is better.

| Model | RMSE, unseen piers | RMSE, longer sequences | R<sup>2</sup>, unseen piers | R<sup>2</sup>, longer sequences |
|---|---:|---:|---:|---:|
| **Proposed PROM-STN** | **0.1235** | **0.1175** | **0.985** | **0.985** |
| ROM with nominal parameters | 0.2205 | 0.2390 | 0.953 | 0.937 |
| MLP | 0.2676 | 0.2711 | 0.930 | 0.919 |
| LightGBM | 0.2684 | 0.2765 | 0.930 | 0.916 |
| XGBoost | 0.2736 | 0.2782 | 0.927 | 0.915 |
| LSTM | 0.2798 | 0.2765 | 0.924 | 0.916 |
| Transformer | 0.2838 | 0.2751 | 0.921 | 0.917 |
| Linear regression | 0.3615 | 0.3690 | 0.872 | 0.851 |
| PSDM on <i>S</i><sub>a</sub>(1 s) | 0.5723 | 0.6028 | 0.680 | 0.602 |

## Data

| Source | Use |
|---|---|
| <a href="https://www.designsafe-ci.org/data/browser/public/nees.public/NEES-2010-0987.groups" target="_blank" rel="noopener noreferrer">Full scale RC column, shake table test (NEES 2010 0987)</a> | Validation of the column model |
| <a href="https://doi.org/10.4043/2079-ms" target="_blank" rel="noopener noreferrer">Mustang Island lateral pile test</a> | Validation of the soil springs |
| RC pile group tests with exposed piles (<a href="https://doi.org/10.1061/(ASCE)BE.1943-5592.0001799" target="_blank" rel="noopener noreferrer">Zhou et al. 2021</a>; <a href="https://doi.org/10.1016/j.oceaneng.2024.118886" target="_blank" rel="noopener noreferrer">He et al. 2024</a>) | Validation of the foundation model |
| <a href="https://www.jackwbaker.com/PEER_gms.html" target="_blank" rel="noopener noreferrer">PEER Transportation Research Program ground motion sets (Baker et al. 2011)</a> | Earthquake records |
| <a href="https://nwis.waterdata.usgs.gov/nwis/peak?site_no=11335000&agency_cd=USGS&format=rdb" target="_blank" rel="noopener noreferrer">USGS annual peak streamflow, Cosumnes River at Michigan Bar (gauge 11335000)</a> | Flood frequency |

## Citation

```bibtex
@article{wakjira2026promstn,
  title   = {Physics-guided state transition network for life cycle
             resilience of RC bridge piers under sequences of earthquakes
             and flood-induced scour},
  author  = {Wakjira, Tadesse G.},
  journal = {Under Review},
  year    = {2026}
}
```

## Authors

<a href="https://www.ai4riselab.com" target="_blank" rel="noopener noreferrer">Tadesse G. Wakjira</a> (<a href="https://github.com/twakjira" target="_blank" rel="noopener noreferrer">@twakjira</a>), AI4RISE Lab

## Development

Developed by the <a href="https://www.ai4riselab.com" target="_blank" rel="noopener noreferrer">AI4RISE Lab</a>.
